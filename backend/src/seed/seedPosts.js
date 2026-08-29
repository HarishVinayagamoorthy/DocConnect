const getPostsData = (createdUsers) => {
  const [drArun, drPriya, drRajesh, drAnanya, drVikram] = createdUsers;

  return [
    {
      authorId: drArun._id,
      content: 'Excited to share the latest clinical outcomes on transcatheter aortic valve replacement (TAVR) procedures. Minimally invasive techniques continue to improve patient recovery times significantly.',
      images: [
        'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=800&auto=format&fit=crop&q=80',
      ],
      likesCount: 24,
      sharesCount: 5,
    },
    {
      authorId: drPriya._id,
      content: 'Seasonal changes bring distinct shifts in barrier function. Here are comparative dermatoscopic evaluations before and after lipid-replenishing protocols in atopic skin types.',
      images: [
        'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&auto=format&fit=crop&q=80',
      ],
      likesCount: 38,
      sharesCount: 12,
    },
    {
      authorId: drRajesh._id,
      content: 'Primary care symposium 2026: Discussing preventive hypertension management strategies across diverse patient demographics. Early lifestyle intervention remains the bedrock of care.',
      images: [
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80',
      ],
      likesCount: 45,
      sharesCount: 9,
    },
    {
      authorId: drAnanya._id,
      content: 'Conducting our monthly developmental milestone workshop for toddlers. Visual cues and interactive play diagnostics yield invaluable insights into early childhood neurodevelopment.',
      images: [
        'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?w=800&auto=format&fit=crop&q=80',
      ],
      likesCount: 52,
      sharesCount: 16,
    },
    {
      authorId: drVikram._id,
      content: 'Post-operative rehabilitation protocol for ACL reconstructions: balancing kinetic chain loading with early joint mobility exercises.',
      images: [
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
      ],
      likesCount: 19,
      sharesCount: 3,
    },
  ];
};

module.exports = getPostsData;
