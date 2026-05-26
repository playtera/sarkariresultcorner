import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { action, name, mobile, dob, category, qualification, state } = body;

    if (!mobile) {
      return Response.json({ success: false, error: 'Mobile number is required' }, { status: 400 });
    }

    // Clean mobile number (just in case)
    const cleanMobile = mobile.trim();

    if (action === 'login') {
      let user = await User.findOne({ mobile: cleanMobile });
      
      // Frictionless: Auto-register if not exists
      if (!user) {
        if (!name) {
          return Response.json({ 
            success: false, 
            error: 'Account not found. Please enter your name to register instantly!',
            isNewUser: true 
          }, { status: 200 });
        }
        
        user = await User.create({
          name: name.trim(),
          mobile: cleanMobile,
          dob: dob || '',
          category: category || 'General',
          qualification: qualification || 'Graduate',
          state: state || 'Delhi'
        });
        
        return Response.json({ 
          success: true, 
          message: 'Account created successfully!', 
          user 
        });
      }

      return Response.json({ success: true, message: 'Logged in successfully!', user });
    }

    if (action === 'sync') {
      const updatedUser = await User.findOneAndUpdate(
        { mobile: cleanMobile },
        { 
          name: name ? name.trim() : 'Aspirant',
          dob: dob || '',
          category: category || 'General',
          qualification: qualification || 'Graduate',
          state: state || 'Delhi'
        },
        { new: true, upsert: true }
      );

      return Response.json({ success: true, message: 'Profile synced successfully!', user: updatedUser });
    }

    return Response.json({ success: false, error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    console.error('[Auth API] Error:', error.message);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
