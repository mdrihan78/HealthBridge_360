import { QuestionTree, QuestionTreeRecord } from '../types';

export const SAMPLE_MINIMAL_TREE: QuestionTree = {
  schema: 1,
  start: 'q_emergency_check',
  nodes: {
    q_emergency_check: {
      type: 'single_choice',
      safety: true,
      text: {
        en: 'Do you have any severe emergency signs right now (e.g., severe chest crushing pain, sudden paralysis, heavy bleeding)?',
        bn: 'আপনার কি এখনই কোনো জরুরি গুরুতর লক্ষণ আছে (যেমন: তীব্র বুকে চাপ, হঠাৎ একপাশ অবশ হওয়া, প্রচুর রক্তপাত)?'
      },
      help: {
        en: 'If yes, seek immediate hospital emergency care.',
        bn: 'হ্যাঁ হলে অবিলম্বে নিকটস্থ জরুরি বিভাগে যোগাযোগ করুন।'
      },
      options: [
        {
          id: 'opt_em_yes',
          label: { en: 'Yes, I have emergency signs', bn: 'হ্যাঁ, জরুরি লক্ষণ রয়েছে' },
          symptoms: ['chest_pain'],
          next: 'q_chest_sev'
        },
        {
          id: 'opt_em_no',
          label: { en: 'No emergency signs', bn: 'কোনো জরুরি লক্ষণ নেই' },
          next: 'q_primary_complaint'
        },
        {
          id: 'opt_em_ns',
          label: { en: 'Not sure', bn: 'নিশ্চিত নই' },
          not_sure: true,
          next: 'q_primary_complaint'
        }
      ]
    },
    q_chest_sev: {
      type: 'scale',
      text: {
        en: 'How severe is the chest discomfort (1 to 10)?',
        bn: 'বুকে ব্যথার তীব্রতা কতটুকু (১ থেকে ১০ স্কেলে)?'
      },
      min: 1,
      max: 10,
      context_key: 'chest_pain',
      next: 'q_chest_dur'
    },
    q_chest_dur: {
      type: 'duration',
      text: {
        en: 'How long has this chest symptom lasted?',
        bn: 'এই লক্ষণটি কতক্ষণ ধরে চলছে?'
      },
      context_key: 'chest_pain',
      options: [
        { id: 'opt_dur_1h', label: { en: 'Under 1 hour', bn: '১ ঘণ্টার কম' }, hours: 1 },
        { id: 'opt_dur_6h', label: { en: '1 to 6 hours', bn: '১ থেকে ৬ ঘণ্টা' }, hours: 4 },
        { id: 'opt_dur_24h', label: { en: 'More than 24 hours', bn: '২৪ ঘণ্টার বেশি' }, hours: 36 }
      ],
      next: 'q_end'
    },
    q_primary_complaint: {
      type: 'single_choice',
      text: {
        en: 'What is your primary symptom?',
        bn: 'আপনার প্রধান অসুস্থতা বা সমস্যা কী?'
      },
      help: {
        en: 'Choose the problem that bothers you most.',
        bn: 'যে সমস্যাটি আপনাকে সবচেয়ে বেশি কষ্ট দিচ্ছে তা বেছে নিন।'
      },
      options: [
        {
          id: 'opt_fever',
          label: { en: 'Fever or chills', bn: 'জ্বর বা শীত লাগা' },
          symptoms: ['high_fever'],
          next: 'q_fever_dur'
        },
        {
          id: 'opt_belly',
          label: { en: 'Belly / stomach pain', bn: 'পেটে বা তলপেটে ব্যথা' },
          symptoms: ['abdominal_pain'],
          next: 'q_belly_sev'
        },
        {
          id: 'opt_skin',
          label: { en: 'Skin rash or itching', bn: 'ত্বকে ফুসকুড়ি বা চুলকানি' },
          symptoms: ['skin_rash'],
          next: 'q_skin_multi'
        },
        {
          id: 'opt_ns',
          label: { en: 'Not sure / General weakness', bn: 'নিশ্চিত না / সাধারণ দুর্বলতা' },
          not_sure: true,
          next: 'q_end'
        }
      ]
    },
    q_fever_dur: {
      type: 'duration',
      text: {
        en: 'How many days have you had this fever?',
        bn: 'কত দিন ধরে আপনার এই জ্বর চলছে?'
      },
      context_key: 'high_fever',
      options: [
        { id: 'opt_f_1d', label: { en: '1 - 2 days', bn: '১ - ২ দিন' }, hours: 36 },
        { id: 'opt_f_5d', label: { en: '3 - 5 days', bn: '৩ - ৫ দিন' }, hours: 96 },
        { id: 'opt_f_week', label: { en: 'More than 7 days', bn: '৭ দিনের বেশি' }, hours: 192 }
      ],
      next: 'q_end'
    },
    q_belly_sev: {
      type: 'scale',
      text: {
        en: 'Rate your stomach pain severity (1 - 10)',
        bn: 'পেটে ব্যথার তীব্রতা নির্ধারণ করুন (১ - ১০)'
      },
      min: 1,
      max: 10,
      context_key: 'abdominal_pain',
      next: 'q_end'
    },
    q_skin_multi: {
      type: 'multi_choice',
      text: {
        en: 'Select any other skin issues you have noticed',
        bn: 'ত্বকে অন্য কোনো সমস্যা দেখে থাকলে নির্বাচন করুন'
      },
      options: [
        { id: 'opt_s_itch', label: { en: 'Intense itching', bn: 'প্রচণ্ড চুলকানি' }, symptoms: ['itching'] },
        { id: 'opt_s_blister', label: { en: 'Water-filled blisters', bn: 'পানিপূর্ণ ফোস্কা' }, symptoms: ['blister'] }
      ],
      none_option: true,
      next: 'q_end'
    },
    q_end: {
      type: 'end'
    }
  }
};

export const MOCK_TREE_RECORDS: QuestionTreeRecord[] = [
  {
    id: 'tree-v1-published',
    version: 1,
    name: 'Standard Clinical Interview v1',
    status: 'published',
    tree: SAMPLE_MINIMAL_TREE,
    created_by: '00000000-0000-0000-0000-000000000001',
    published_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    author_name: 'Dr. Rafiqul Islam (Admin)',
    node_count: Object.keys(SAMPLE_MINIMAL_TREE.nodes).length
  },
  {
    id: 'tree-v2-draft',
    version: 2,
    name: 'Monsoon Outbreak & Rash Specialization Draft',
    status: 'draft',
    tree: {
      ...SAMPLE_MINIMAL_TREE,
      nodes: {
        ...SAMPLE_MINIMAL_TREE.nodes,
        q_rash_extra: {
          type: 'single_choice',
          text: {
            en: 'Did the rash start after fever subsided?',
            bn: 'জ্বর কমার পর কি র‍্যাশ শুরু হয়েছিল?'
          },
          options: [
            { id: 'opt_r_yes', label: { en: 'Yes', bn: 'হ্যাঁ' }, symptoms: ['skin_rash'], next: 'q_end' },
            { id: 'opt_r_no', label: { en: 'No', bn: 'না' }, next: 'q_end' },
            { id: 'opt_r_ns', label: { en: 'Not sure', bn: 'নিশ্চিত না' }, not_sure: true, next: 'q_end' }
          ]
        }
      }
    },
    created_by: '00000000-0000-0000-0000-000000000001',
    published_at: null,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    author_name: 'Dr. Rafiqul Islam (Admin)',
    node_count: Object.keys(SAMPLE_MINIMAL_TREE.nodes).length + 1
  },
  {
    id: 'tree-v0-archived',
    version: 0,
    name: 'Legacy Pilot Interview Tree',
    status: 'archived',
    tree: SAMPLE_MINIMAL_TREE,
    created_by: '00000000-0000-0000-0000-000000000001',
    published_at: new Date(Date.now() - 86400000 * 30).toISOString(),
    created_at: new Date(Date.now() - 86400000 * 45).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 30).toISOString(),
    author_name: 'System Admin',
    node_count: Object.keys(SAMPLE_MINIMAL_TREE.nodes).length
  }
];
