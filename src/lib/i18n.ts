import type { Metadata } from 'next';
import { StoryType } from '@/types/api';

export type Locale = 'en' | 'bn';
export const DEFAULT_LOCALE: Locale = 'en';
export const SUPPORTED_LOCALES: Locale[] = ['en', 'bn'];

export function normalizeLocale(value: string | undefined): Locale {
  return value === 'bn' ? 'bn' : 'en';
}

export function pickText<T extends Record<string, unknown>>(
  obj: T | null | undefined,
  baseKey: string,
  locale: Locale
): string {
  if (!obj) return '';
  const primary = obj[`${baseKey}_${locale}`];
  if (typeof primary === 'string' && primary.trim()) return primary;
  const fallback = obj[`${baseKey}_en`];
  return typeof fallback === 'string' ? fallback : '';
}

export function pickArray<T extends Record<string, unknown>>(
  obj: T | null | undefined,
  baseKey: string,
  locale: Locale
): string[] {
  if (!obj) return [];
  const primary = obj[`${baseKey}_${locale}`];
  if (Array.isArray(primary) && primary.length > 0) return primary as string[];
  const fallback = obj[`${baseKey}_en`];
  return Array.isArray(fallback) ? (fallback as string[]) : [];
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  ''
);

export function buildLocaleMetadata(options: {
  locale: Locale;
  path: string;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
}): Metadata {
  const cleanPath = options.path.startsWith('/') ? options.path : `/${options.path}`;
  const normalizedPath = cleanPath === '/' ? '' : cleanPath;
  const title = options.locale === 'bn' ? options.title_bn : options.title_en;
  const description =
    options.locale === 'bn' ? options.description_bn : options.description_en;

  return {
    title: `${title} | Human Development Forum Bangladesh`,
    description,
    alternates: {
      canonical: `${SITE_URL}/${options.locale}${normalizedPath}`,
      languages: {
        en: `${SITE_URL}/en${normalizedPath}`,
        bn: `${SITE_URL}/bn${normalizedPath}`,
        'x-default': `${SITE_URL}/en${normalizedPath}`,
      },
    },
    openGraph: {
      title: `${title} | Human Development Forum Bangladesh`,
      description,
      url: `${SITE_URL}/${options.locale}${normalizedPath}`,
      siteName: 'Human Development Forum Bangladesh',
      locale: options.locale === 'bn' ? 'bn_BD' : 'en_US',
      type: 'website',
    },
  };
}

export function getStoryTypeLabel(type: StoryType, locale: Locale): string {
  const labels: Record<StoryType, { en: string; bn: string }> = {
    blog: { en: 'Blogs', bn: 'ব্লগ' },
    milestone: { en: 'Our Milestone', bn: 'আমাদের মাইলফলক' },
    media_news: { en: 'Media & News', bn: 'মিডিয়া ও সংবাদ' },
    award: { en: 'Awards & Global Recognition', bn: 'পুরস্কার ও বৈশ্বিক স্বীকৃতি' },
  };
  return labels[type][locale];
}

const dictionaries = {
  en: {
    orgName: 'Human Development Forum Bangladesh',
    orgShort: 'HDFB',
    nav: {
      home: 'Home',
      initiatives: 'Our Initiative',
      stories: 'Stories',
      focusAreas: 'Focus Areas',
      getInvolved: 'Get Involved',
      donate: 'Donate',
      blogs: 'Blogs',
      milestone: 'Our Milestone',
      mediaNews: 'Media & News',
      awards: 'Awards & Global Recognition',
      allStories: 'All Stories',
    },
    home: {
      previousProjectsTitle: 'Previous Projects',
      previousProjectsSubtitle:
        'Completed humanitarian and community-led initiatives making lasting impact across Bangladesh.',
      upcomingProjectsTitle: 'Upcoming Projects',
      upcomingProjectsSubtitle:
        'Upcoming initiatives preparing to reach vulnerable families and communities.',
      partnersTitle: 'Our Trusted Partners',
      partnersSubtitle: 'Organizations standing with us to build resilient communities.',
      videoTitle: 'Impact in Action',
      videoSubtitle: 'Watch how your support transforms lives across Bangladesh.',
      mouTitle: 'MoU Signings & Collaborations',
      mouSubtitle: 'Formal strategic partnerships strengthening grassroots human development.',
      galleryTitle: 'Photo Gallery',
      gallerySubtitle: 'Moments from our field operations, volunteers, and community programs.',
      viewDetails: 'View Details',
      viewAllInitiatives: 'Explore All Initiatives',
      donateNow: 'Donate Now',
      signedOn: 'Signed on',
      allPhotos: 'All',
    },
    initiatives: {
      pageTitle: 'Our Initiatives',
      pageSubtitle:
        'Explore our ongoing, upcoming, and completed humanitarian programs across Bangladesh.',
      filterAll: 'All',
      filterPrevious: 'Previous',
      filterUpcoming: 'Upcoming',
      allCategories: 'All Categories',
      empty: 'No initiatives matched your filter.',
      expenseTitle: 'Program Focus & Expense Allocation Areas',
      supportTitle: 'Support This Initiative',
      supportDesc:
        'Your direct contribution helps sustain transparent, community-focused humanitarian aid.',
      donateToProject: 'Donate to This Initiative',
      backToList: 'Back to Initiatives',
    },
    focusAreas: {
      pageTitle: 'Focus Areas',
      pageSubtitle:
        'Core thematic areas driving sustainable education, climate resilience, health, and relief.',
      exploreProjects: 'View Related Initiatives',
      donateToArea: 'Donate to This Area',
    },
    stories: {
      pageTitle: 'Stories & Recognition',
      pageSubtitle:
        'Field stories, organizational milestones, media coverage, and international awards.',
      readMore: 'Read Full Story',
      backToStories: 'Back to Stories',
      empty: 'No stories published in this category yet.',
    },
    getInvolved: {
      pageTitle: 'Get Involved',
      pageSubtitle:
        'Join Human Development Forum Bangladesh as a dedicated volunteer or build a purpose-driven career with us.',
      volunteerTab: 'Volunteer',
      careerTab: 'Career',
      volunteerIntroTitle: 'Become an HDFB Volunteer',
      volunteerIntroDesc:
        'Our volunteers are the heartbeat of every relief camp, book drive, health outreach, and climate action across Bangladesh.',
      guidelinesTitle: 'Volunteer Guidelines',
      guidelines: [
        'Commit with integrity, empathy, and respect for community dignity.',
        'Participate actively in orientation and safety briefings before field deployment.',
        'Uphold HDFB non-partisan humanitarian principles in all outreach activities.',
      ],
      volunteerFormTitle: 'Volunteer Application Form',
      fullName: 'Full Name',
      fatherName: "Father's Name",
      mobile: 'Mobile Number',
      email: 'Email Address',
      address: 'Full Address',
      skillsOrInterest: 'Skills / Areas of Interest',
      submitVolunteer: 'Submit Volunteer Application',
      volunteerSuccess:
        'Thank you! Your volunteer application has been received by our team.',
      openPositions: 'Open Positions',
      noCareers: 'No open positions at the moment. Please check back soon.',
      deadline: 'Application Deadline',
      applyBtn: 'Apply',
      jobDetails: 'Position Overview',
      responsibilities: 'Key Responsibilities',
      notes: 'Additional Notes',
      location: 'Location',
      experience: 'Experience',
      salary: 'Compensation',
      applyFormTitle: 'Submit Job Application',
      dob: 'Date of Birth',
      nid: 'National ID (NID)',
      currentAddress: 'Current Address',
      permanentAddress: 'Permanent Address',
      institutionType: 'Institution Type',
      institutionName: 'Institution Name',
      department: 'Department / Subject',
      bachelorCgpa: "Bachelor's CGPA (Optional)",
      mastersCgpa: "Master's CGPA (Optional)",
      facebookUrl: 'Facebook Profile URL (Optional)',
      cvUpload: 'Upload CV (PDF or DOC/DOCX)',
      submitApplication: 'Submit Application',
      applicationSuccess: 'Your job application has been submitted successfully!',
      backToCareers: 'Back to Careers',
    },
    donate: {
      pageTitle: 'Make a Donation',
      pageSubtitle:
        'Every contribution directly supports humanitarian programs across Bangladesh.',
      selectCategory: 'Select Cause / Category',
      selectAmount: 'Select Amount (BDT)',
      customAmount: 'Or Enter Custom Amount (BDT)',
      donorName: 'Donor Name',
      mobile: 'Mobile Number',
      anonymousLabel: 'Do not reveal my name (Anonymous)',
      paymentMethod: 'Select Payment Gateway',
      proceedBtn: 'Proceed to Secure Payment',
      processing: 'Connecting to Payment Gateway...',
      invoiceTitle: 'Official Donation Receipt',
      downloadPdf: 'Download PDF Invoice',
      transactionId: 'Transaction ID',
      date: 'Date',
      category: 'Category',
      gateway: 'Payment Gateway',
      amount: 'Amount (BDT)',
      donor: 'Donor Name',
      anonymousDonor: 'Anonymous Donor',
      status: 'Status',
      paymentSuccessTitle: 'Thank You for Your Generosity!',
      paymentSuccessDesc: 'Your donation has been verified and completed.',
      paymentFailedTitle: 'Payment Not Completed',
      paymentFailedDesc: 'Your payment could not be completed or was cancelled.',
      viewInvoice: 'View Receipt & Download PDF',
      tryAgain: 'Try Donating Again',
    },
    footer: {
      navigation: 'Quick Links',
      legal: 'Legal & Policies',
      privacyPolicy: 'Privacy Policy',
      termsConditions: 'Terms & Conditions',
      contact: 'Contact Us',
    },
    common: {
      loading: 'Loading...',
      error: 'Something went wrong. Please try again.',
      close: 'Close',
      previous: 'Previous',
      next: 'Next',
    },
  },
  bn: {
    orgName: 'হিউম্যান ডেভেলপমেন্ট ফোরাম বাংলাদেশ',
    orgShort: 'এইচডিএফবি',
    nav: {
      home: 'হোম',
      initiatives: 'আমাদের উদ্যোগ',
      stories: 'গল্পসমূহ',
      focusAreas: 'কার্যক্ষেত্র',
      getInvolved: 'যুক্ত হোন',
      donate: 'দান করুন',
      blogs: 'ব্লগ',
      milestone: 'আমাদের মাইলফলক',
      mediaNews: 'মিডিয়া ও সংবাদ',
      awards: 'পুরস্কার ও বৈশ্বিক স্বীকৃতি',
      allStories: 'সকল গল্প',
    },
    home: {
      previousProjectsTitle: 'পূর্ববর্তী প্রকল্পসমূহ',
      previousProjectsSubtitle:
        'বাংলাদেশজুড়ে সম্পন্ন মানবিক ও সমাজ-উন্নয়নমূলক কার্যক্রম।',
      upcomingProjectsTitle: 'আসন্ন প্রকল্পসমূহ',
      upcomingProjectsSubtitle:
        'ঝুঁকিপূর্ণ পরিবার ও জনগোষ্ঠীর কাছে পৌঁছানোর জন্য আসন্ন উদ্যোগ।',
      partnersTitle: 'আমাদের সহযোগী প্রতিষ্ঠানসমূহ',
      partnersSubtitle: 'সহনশীল সমাজ গঠনে আমাদের পাশে থাকা অংশীদার সংস্থাগুলো।',
      videoTitle: 'কার্যক্রমে আমাদের প্রভাব',
      videoSubtitle: 'দেখুন আপনার সহায়তা কীভাবে মানুষের জীবনে পরিবর্তন আনছে।',
      mouTitle: 'সমঝোতা স্মারক ও অংশীদারিত্ব',
      mouSubtitle: 'তৃণমূল মানবিক উন্নয়নে স্বাক্ষরিত কৌশলগত অংশীদারিত্ব।',
      galleryTitle: 'ফটো গ্যালারি',
      gallerySubtitle: 'মাঠ পর্যায়ের কার্যক্রম, স্বেচ্ছাসেবক এবং কমিউনিটি প্রোগ্রামের মুহূর্ত।',
      viewDetails: 'বিস্তারিত দেখুন',
      viewAllInitiatives: 'সকল উদ্যোগ দেখুন',
      donateNow: 'এখনই দান করুন',
      signedOn: 'স্বাক্ষরের তারিখ',
      allPhotos: 'সকল',
    },
    initiatives: {
      pageTitle: 'আমাদের উদ্যোগসমূহ',
      pageSubtitle:
        'বাংলাদেশজুড়ে আমাদের চলমান, আসন্ন এবং সম্পন্ন মানবিক কার্যক্রমসমূহ দেখুন।',
      filterAll: 'সকল',
      filterPrevious: 'পূর্ববর্তী',
      filterUpcoming: 'আসন্ন',
      allCategories: 'সকল বিভাগ',
      empty: 'আপনার ফিল্টারের সাথে কোনো উদ্যোগ মেলেনি।',
      expenseTitle: 'কার্যক্রমের ব্যয় ও সহায়তার খাতসমূহ',
      supportTitle: 'এই উদ্যোগে সহায়তা করুন',
      supportDesc:
        'আপনার সরাসরি অনুদান স্বচ্ছ ও মানবিক সহায়তা কার্যক্রম চালিয়ে নিতে সাহায্য করে।',
      donateToProject: 'এই উদ্যোগে দান করুন',
      backToList: 'সকল উদ্যোগে ফিরে যান',
    },
    focusAreas: {
      pageTitle: 'আমাদের কার্যক্ষেত্র',
      pageSubtitle:
        'টেকসই শিক্ষা, জলবায়ু সহনশীলতা, স্বাস্থ্য ও মানবিক সহায়তার মূল ক্ষেত্রসমূহ।',
      exploreProjects: 'সংশ্লিষ্ট উদ্যোগ দেখুন',
      donateToArea: 'এই ক্ষেত্রে দান করুন',
    },
    stories: {
      pageTitle: 'গল্প ও স্বীকৃতি',
      pageSubtitle:
        'মাঠ পর্যায়ের গল্প, আমাদের মাইলফলক, গণমাধ্যমের সংবাদ এবং বৈশ্বিক পুরস্কার।',
      readMore: 'সম্পূর্ণ পড়ুন',
      backToStories: 'সকল গল্পে ফিরে যান',
      empty: 'এই বিভাগে এখনো কোনো গল্প প্রকাশিত হয়নি।',
    },
    getInvolved: {
      pageTitle: 'আমাদের সাথে যুক্ত হোন',
      pageSubtitle:
        'স্বেচ্ছাসেবক হিসেবে মানবিক কাজে অংশ নিন অথবা আমাদের সাথে অর্থবহ ক্যারিয়ার গড়ুন।',
      volunteerTab: 'স্বেচ্ছাসেবক',
      careerTab: 'ক্যারিয়ার',
      volunteerIntroTitle: 'এইচডিএফবি স্বেচ্ছাসেবক হোন',
      volunteerIntroDesc:
        'বাংলাদেশজুড়ে ত্রাণ বিতরণ, বই উৎসব, স্বাস্থ্য ক্যাম্প ও জলবায়ু কার্যক্রমের প্রাণশক্তি আমাদের স্বেচ্ছাসেবকরা।',
      guidelinesTitle: 'স্বেচ্ছাসেবক নির্দেশিকা',
      guidelines: [
        'সততা, সহমর্মিতা এবং মানুষের মর্যাদার প্রতি শ্রদ্ধা রেখে কাজ করুন।',
        'মাঠ পর্যায়ে অংশগ্রহণের পূর্বে ওরিয়েন্টেশন ও নিরাপত্তা নির্দেশনা অনুসরণ করুন।',
        'সকল কার্যক্রমে এইচডিএফবি-এর নিরপেক্ষ মানবিক নীতিমালা বজায় রাখুন।',
      ],
      volunteerFormTitle: 'স্বেচ্ছাসেবক আবেদন ফর্ম',
      fullName: 'পূর্ণ নাম',
      fatherName: 'পিতার নাম',
      mobile: 'মোবাইল নম্বর',
      email: 'ইমেইল ঠিকানা',
      address: 'বর্তমান ঠিকানা',
      skillsOrInterest: 'দক্ষতা / আগ্রহের ক্ষেত্র',
      submitVolunteer: 'স্বেচ্ছাসেবক আবেদন জমা দিন',
      volunteerSuccess: 'ধন্যবাদ! আপনার স্বেচ্ছাসেবক আবেদনটি সফলভাবে গৃহীত হয়েছে।',
      openPositions: 'চলমান নিয়োগ বিজ্ঞপ্তি',
      noCareers: 'এই মুহূর্তে কোনো নিয়োগ বিজ্ঞপ্তি নেই। অনুগ্রহ করে পরে আবার দেখুন।',
      deadline: 'আবেদনের শেষ তারিখ',
      applyBtn: 'আবেদন করুন',
      jobDetails: 'পদের বিবরণ',
      responsibilities: 'মূল দায়িত্বসমূহ',
      notes: 'অতিরিক্ত নির্দেশনা',
      location: 'কর্মস্থল',
      experience: 'অভিজ্ঞতা',
      salary: 'বেতন ও সুযোগ-সুবিধা',
      applyFormTitle: 'চাকরির আবেদন ফর্ম',
      dob: 'জন্ম তারিখ',
      nid: 'জাতীয় পরিচয়পত্র (NID)',
      currentAddress: 'বর্তমান ঠিকানা',
      permanentAddress: 'স্থায়ী ঠিকানা',
      institutionType: 'শিক্ষা প্রতিষ্ঠানের ধরন',
      institutionName: 'শিক্ষা প্রতিষ্ঠানের নাম',
      department: 'বিভাগ / বিষয়',
      bachelorCgpa: 'স্নাতক সিজিপিএ (ঐচ্ছিক)',
      mastersCgpa: 'স্নাতকোত্তর সিজিপিএ (ঐচ্ছিক)',
      facebookUrl: 'ফেসবুক প্রোফাইল লিংক (ঐচ্ছিক)',
      cvUpload: 'সিভি আপলোড করুন (PDF বা DOC/DOCX)',
      submitApplication: 'আবেদন জমা দিন',
      applicationSuccess: 'আপনার চাকরির আবেদনটি সফলভাবে জমা হয়েছে!',
      backToCareers: 'নিয়োগ বিজ্ঞপ্তিতে ফিরে যান',
    },
    donate: {
      pageTitle: 'অনুদান প্রদান করুন',
      pageSubtitle: 'আপনার প্রতিটি অনুদান বাংলাদেশজুড়ে মানবিক কার্যক্রমে ব্যয় হয়।',
      selectCategory: 'সহায়তার খাত নির্বাচন করুন',
      selectAmount: 'পরিমাণ নির্বাচন করুন (টাকা)',
      customAmount: 'অথবা নিজস্ব পরিমাণ লিখুন (BDT)',
      donorName: 'দাতার নাম',
      mobile: 'মোবাইল নম্বর',
      anonymousLabel: 'আমার নাম প্রকাশ করবেন না (বেনামী)',
      paymentMethod: 'পেমেন্ট মাধ্যম নির্বাচন করুন',
      proceedBtn: 'নিরাপদ পেমেন্টে এগিয়ে যান',
      processing: 'পেমেন্ট গেটওয়েতে সংযুক্ত হচ্ছে...',
      invoiceTitle: 'অনুদানের আনুষ্ঠানিক রশিদ',
      downloadPdf: 'পিডিএফ রশিদ ডাউনলোড করুন',
      transactionId: 'ট্রানজ্যাকশন আইডি',
      date: 'তারিখ',
      category: 'বিভাগ',
      gateway: 'পেমেন্ট গেটওয়ে',
      amount: 'পরিমাণ (BDT)',
      donor: 'দাতার নাম',
      anonymousDonor: 'বেনামী দাতা',
      status: 'অবস্থা',
      paymentSuccessTitle: 'আপনার উদারতার জন্য আন্তরিক ধন্যবাদ!',
      paymentSuccessDesc: 'আপনার অনুদান যাচাইকৃত ও সফলভাবে সম্পন্ন হয়েছে।',
      paymentFailedTitle: 'পেমেন্ট সম্পন্ন হয়নি',
      paymentFailedDesc: 'আপনার পেমেন্টটি সম্পন্ন করা যায়নি অথবা বাতিল হয়েছে।',
      viewInvoice: 'রশিদ দেখুন ও পিডিএফ ডাউনলোড করুন',
      tryAgain: 'পুনরায় চেষ্টা করুন',
    },
    footer: {
      navigation: 'গুরুত্বপূর্ণ লিংক',
      legal: 'নীতিমালা ও শর্তাবলী',
      privacyPolicy: 'গোপনীয়তা নীতি',
      termsConditions: 'শর্তাবলী',
      contact: 'যোগাযোগ',
    },
    common: {
      loading: 'লোড হচ্ছে...',
      error: 'একটি ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      close: 'বন্ধ করুন',
      previous: 'পূর্ববর্তী',
      next: 'পরবর্তী',
    },
  },
} as const;

export function t(locale: Locale) {
  return dictionaries[locale];
}
