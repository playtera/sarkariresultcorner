import { FileText } from 'lucide-react'
import { RawPostJsonEditor } from '../components/RawPostJsonEditor'
import { CustomPostInput } from '../components/CustomPostInput'

export default {
  name: 'post',
  title: 'Post',
  type: 'document',
  icon: FileText,
  components: {
    input: CustomPostInput,
  },
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: Rule => Rule.required(),
    },
    {
      name: 'mainImage',
      title: 'Main image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'status',
      title: 'Post Status',
      type: 'string',
      options: {
        list: [
          { title: 'Live / Active (Link Active)', value: 'published' },
          { title: 'Coming Soon / Update Later (Link Inactive)', value: 'pending' },
        ],
        layout: 'radio',
      },
      initialValue: 'published',
    },
    {
      name: 'tracking',
      title: 'Auto-Sync Monitor Settings',
      type: 'object',
      fields: [
        {
          name: 'enabled',
          title: 'Enable Auto-Sync Check',
          type: 'boolean',
          initialValue: true,
        },
        {
          name: 'sourceSlug',
          title: 'Source Slug for monitoring (sarkariresult.com.cm/[slug])',
          type: 'string',
          description: 'Original post slug. Agar target site par slug alg hai to yahan daalein, verna blank chhod dein (system dynamic post slug use karega).'
        },
        {
          name: 'updateAvailable',
          title: 'Update Available on Source Site',
          type: 'boolean',
          readOnly: true,
          initialValue: false,
        },
        {
          name: 'lastScrapedLinks',
          title: 'Last Scraped Links (System Reference)',
          type: 'text',
          readOnly: true,
        },
        {
          name: 'telegramNotified',
          title: 'Telegram Alert Sent',
          type: 'boolean',
          initialValue: false,
        },
        {
          name: 'facebookPosted',
          title: 'Facebook Page Posted',
          type: 'boolean',
          initialValue: false,
        },
        {
          name: 'whatsappPosted',
          title: 'WhatsApp Channel Posted',
          type: 'boolean',
          initialValue: false,
        }
      ]
    },
    {
      name: 'sourceSlug',
      title: 'Source Slug',
      type: 'string',
      description: 'Original source slug of the post (synced to Supabase on publish)',
    },
    {
      name: 'rawPostJson',
      title: 'Gemini Raw JSON (Copy-Paste)',
      type: 'text',
      description: 'Gemini se generate kiya hua pura post JSON block yahan direct copy-paste kar dein. System automatically postName, contentHtml, dates, states aur qualifications process kar lega.',
      components: {
        input: RawPostJsonEditor
      }
    },
    {
      name: 'department',
      title: 'Department',
      type: 'string',
      description: 'Department/Recruitment body name (e.g. SSC, RRB, UP Police) parsed from Gemini JSON or entered manually (Optional)',
    },
    {
      name: 'states',
      title: 'Target States',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Target states for this vacancy. Manually check or let the JSON parse them (Optional)',
      options: {
        list: [
          {title: 'All India', value: 'All India'},
          {title: 'Delhi', value: 'Delhi'},
          {title: 'Uttar Pradesh (UP)', value: 'Uttar Pradesh (UP)'},
          {title: 'Bihar', value: 'Bihar'},
          {title: 'Rajasthan', value: 'Rajasthan'},
          {title: 'Madhya Pradesh (MP)', value: 'Madhya Pradesh (MP)'},
          {title: 'Haryana', value: 'Haryana'},
          {title: 'Punjab', value: 'Punjab'},
        ],
        layout: 'grid'
      }
    },
    {
      name: 'qualifications',
      title: 'Required Qualifications',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Required qualifications for this vacancy. Manually check or let the JSON parse them (Optional)',
      options: {
        list: [
          {title: '10th Pass', value: '10th Pass'},
          {title: '12th Pass (10+2)', value: '12th Pass (10+2)'},
          {title: 'Graduate', value: 'Graduate'},
          {title: 'Post Graduate', value: 'Post Graduate'},
          {title: 'B.E. / B.Tech', value: 'B.E. / B.Tech'},
          {title: 'Diploma', value: 'Diploma'},
          {title: 'ITI', value: 'ITI'},
        ],
        layout: 'grid'
      }
    }
  ],
  preview: {
    select: {
      title: 'title',
      media: 'mainImage',
      status: 'status',
      updateAvailable: 'tracking.updateAvailable',
    },
    prepare({ title, media, status, updateAvailable }) {
      let subtitle = null;
      if (updateAvailable) {
        subtitle = '🚨 UPDATE AVAILABLE! (Action required)';
      } else if (status === 'pending') {
        subtitle = '⏳ PENDING UPDATE (Coming Soon)';
      }
      return {
        title: title || 'Untitled',
        media,
        subtitle,
      };
    },
  },
}
