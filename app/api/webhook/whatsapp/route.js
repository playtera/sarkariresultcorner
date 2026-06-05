import { NextResponse } from 'next/server';
import { supabaseAdmin } from '../../../../lib/supabase';

// helper to send messages back to the user via Meta Cloud API
async function sendMetaMessage(to, payload) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    console.error('[WhatsApp Chatbot] Missing credentials in environment variables.');
    return;
  }

  const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        ...payload
      })
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('[WhatsApp Chatbot] Meta API error:', data);
    } else {
      console.log('[WhatsApp Chatbot] Message sent successfully:', data.messages?.[0]?.id);
    }
  } catch (err) {
    console.error('[WhatsApp Chatbot] Network error:', err.message);
  }
}

// 1. GET Request: Handles Meta Webhook Verification
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  // Define your own verification token (must match what you enter in Meta Dashboard)
  const localVerifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'sarkari_whatsapp_verify_token';

  if (mode && token) {
    if (mode === 'subscribe' && token === localVerifyToken) {
      console.log('[WhatsApp Webhook] Verification successful!');
      return new Response(challenge, { status: 200 });
    } else {
      console.warn('[WhatsApp Webhook] Verification failed: Tokens mismatch.');
      return new Response('Forbidden', { status: 403 });
    }
  }
  return new Response('Bad Request', { status: 400 });
}

// 2. POST Request: Handles Chat Messages & Button Click Events
export async function POST(req) {
  try {
    const body = await req.json();

    // Verify this is a WhatsApp status or message update
    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];

      if (message) {
        const from = message.from; // Sender's phone number
        const msgType = message.type;
        let bodyText = '';

        console.log(`[WhatsApp Chatbot] Received message of type "${msgType}" from ${from}`);

        // Handle Quick Reply Button Clicks
        if (msgType === 'interactive') {
          const interactiveType = message.interactive?.type;
          
          if (interactiveType === 'button_reply') {
            const buttonId = message.interactive?.button_reply?.id;
            const buttonTitle = message.interactive?.button_reply?.title || '';
            bodyText = `Button Clicked: ${buttonTitle} (${buttonId})`;
            console.log(`[WhatsApp Chatbot] Button click detected: ${buttonId}`);

            if (buttonId === 'btn_hire') {
              // User clicked "HIRE" -> Send "CV" & "Portfolio" options
              await sendMetaMessage(from, {
                type: 'interactive',
                interactive: {
                  type: 'button',
                  body: {
                    text: 'Please select what you would like to view:'
                  },
                  action: {
                    buttons: [
                      {
                        type: 'reply',
                        reply: {
                          id: 'btn_cv',
                          title: 'CV 📄'
                        }
                      },
                      {
                        type: 'reply',
                        reply: {
                          id: 'btn_portfolio',
                          title: 'Portfolio 🎨'
                        }
                      }
                    ]
                  }
                }
              });
            } else if (buttonId === 'btn_cv') {
              // User clicked "CV" -> Send CV document file
              await sendMetaMessage(from, {
                type: 'document',
                document: {
                  link: 'https://sarkariresultcorner.com/assets/sample-cv.pdf', // Replace with your real CV PDF URL
                  filename: 'My_Resume.pdf',
                  caption: 'Here is my CV/Resume. Let me know if you have any questions!'
                }
              });
            } else if (buttonId === 'btn_portfolio') {
              // User clicked "Portfolio" -> Send Portfolio Link / Image
              await sendMetaMessage(from, {
                type: 'image',
                image: {
                  link: 'https://sarkariresultcorner.com/srcheader_darkmode.png', // Replace with your portfolio screenshot URL
                  caption: 'Here is a screenshot of my portfolio site. Visit https://sarkariresultcorner.com for more details!'
                }
              });
            }
          }
        } 
        // Handle Standard Text Messages (First Contact)
        else if (msgType === 'text') {
          const textBody = message.text?.body || '';
          bodyText = textBody;
          console.log(`[WhatsApp Chatbot] Text content: "${textBody}"`);

          // Reply with Description + "HIRE" button
          await sendMetaMessage(from, {
            type: 'interactive',
            interactive: {
              type: 'button',
              body: {
                text: 'Welcome! I am glad to connect with you. Please select the option below to proceed.'
              },
              action: {
                buttons: [
                  {
                    type: 'reply',
                    reply: {
                      id: 'btn_hire',
                      title: 'HIRE 💼'
                    }
                  }
                ]
              }
            }
          });
        } else {
          bodyText = `Other Message Type: ${msgType}`;
        }

        // Log the interaction into Supabase for tracking & analytics!
        try {
          const { error: dbError } = await supabaseAdmin
            .from('whatsapp_chat_logs')
            .insert([{
              sender_phone: from,
              message_type: msgType,
              message_body: bodyText
            }]);

          if (dbError) {
            console.error('[WhatsApp Chatbot Log] Supabase error:', dbError.message);
          } else {
            console.log(`[WhatsApp Chatbot Log] Logged conversation event for user ${from} successfully.`);
          }
        } catch (dbErr) {
          console.error('[WhatsApp Chatbot Log] Supabase exception:', dbErr.message || dbErr);
        }
      }
      return NextResponse.json({ status: 'success' });
    }

    return NextResponse.json({ status: 'ignored' });
  } catch (err) {
    console.error('[WhatsApp Chatbot] Handler error:', err.message);
    return NextResponse.json({ status: 'error', error: err.message }, { status: 500 });
  }
}
