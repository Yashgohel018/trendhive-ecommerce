// src/pages/static/Careers.jsx
import { useState } from 'react';
import { Briefcase, MapPin, Clock, ChevronDown, ArrowRight, Heart, Zap, Users, TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';
import usePageMeta from '../../hooks/usePageMeta';

const perks = [
  { icon: Heart,      title: 'Health & Wellness',    desc: 'Full medical, dental & mental health coverage for you and your family.' },
  { icon: Zap,        title: 'Fast Growth',          desc: 'We promote from within. Your career grows as TrendHive grows.' },
  { icon: Users,      title: 'Great Team',           desc: 'Work with passionate, talented people who love what they do.' },
  { icon: TrendingUp, title: 'Stock Options',        desc: 'Every employee gets a stake in TrendHive\'s success.' },
];

const openings = [
  { id: 1, title: 'Senior Frontend Engineer',       dept: 'Engineering',   type: 'Full-time', location: 'Mumbai / Remote',    desc: 'Build pixel-perfect, high-performance React applications for millions of fashion shoppers.' },
  { id: 2, title: 'Product Manager — Growth',       dept: 'Product',       type: 'Full-time', location: 'Mumbai',             desc: 'Drive user acquisition, retention, and conversion across all TrendHive touchpoints.' },
  { id: 3, title: 'Fashion Merchandising Head',     dept: 'Merchandising', type: 'Full-time', location: 'Mumbai',             desc: 'Curate and manage our product catalogue — work directly with top fashion brands.' },
  { id: 4, title: 'Brand Partnership Manager',      dept: 'Business Dev',  type: 'Full-time', location: 'Delhi / Mumbai',     desc: 'Onboard new brand partners and manage existing relationships to grow our catalogue.' },
  { id: 5, title: 'Content & Social Media Manager', dept: 'Marketing',     type: 'Full-time', location: 'Remote',             desc: 'Lead TrendHive\'s social presence, influencer campaigns, and editorial content strategy.' },
  { id: 6, title: 'Data Analyst',                   dept: 'Data',          type: 'Full-time', location: 'Bangalore / Remote', desc: 'Translate complex data into actionable insights that drive product and business decisions.' },
  { id: 7, title: 'UI/UX Designer',                 dept: 'Design',        type: 'Full-time', location: 'Remote',             desc: 'Design delightful, intuitive experiences that make shopping feel effortless and fun.' },
  { id: 8, title: 'Customer Experience Associate',  dept: 'Support',       type: 'Part-time', location: 'Remote',             desc: 'Be the first point of contact for our customers — resolve issues with empathy and speed.' },
];

const Careers = () => {
  usePageMeta('Careers', 'Join the TrendHive team! Explore open roles in engineering, product, design, merchandising, and more.');
  const [openId, setOpenId] = useState(null);

  const handleApply = (title) => {
    toast.success(`Application for "${title}" submitted! We'll be in touch within 5 business days.`, { duration: 5000 });
  };

  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden bg-gradient-to-br from-dark-950 via-primary-950 to-dark-900 py-24 px-4">
        <div className="careers-hero-bg absolute inset-0 opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-950/90 to-primary-950/80" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary-500/30 text-primary-400 text-xs font-semibold mb-6">
            <Briefcase size={12} />
            {openings.length} Open Positions
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-5">Build the Future of Fashion</h1>
          <p className="text-dark-300 text-lg max-w-2xl mx-auto">Join a mission-driven team redefining how India shops for fashion. We're bold, fast-moving, and obsessed with our customers.</p>
        </div>
      </div>

      {/* Perks */}
      <div className="bg-white border-b border-dark-100 py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-dark-900 text-center mb-10">Why TrendHive?</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perks.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-5 text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary-50 flex items-center justify-center mx-auto mb-3">
                  <Icon size={22} className="text-primary-600" strokeWidth={1.75} />
                </div>
                <p className="font-bold text-dark-900 mb-2">{title}</p>
                <p className="text-sm text-dark-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Job Listings */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-display text-3xl font-bold text-dark-900 mb-2">Open Positions</h2>
        <p className="text-dark-500 mb-10">We're always looking for great people. Don't see a perfect fit? Send us your CV anyway.</p>

        <div className="space-y-3">
          {openings.map((job) => (
            <div key={job.id} className="card overflow-hidden">
              <button
                onClick={() => setOpenId(openId === job.id ? null : job.id)}
                className="w-full flex items-center justify-between p-5 text-left gap-4 group"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs font-bold">{job.dept}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-dark-50 text-dark-600 text-xs font-medium">{job.type}</span>
                  </div>
                  <p className="font-bold text-dark-900 text-base group-hover:text-primary-600 transition-colors">{job.title}</p>
                  <div className="flex items-center gap-1 text-xs text-dark-400 mt-1">
                    <MapPin size={12} strokeWidth={2} />
                    {job.location}
                  </div>
                </div>
                <ChevronDown size={18} className={`text-dark-400 flex-shrink-0 transition-transform duration-300 ${openId === job.id ? 'rotate-180 text-primary-500' : ''}`} />
              </button>

              {openId === job.id && (
                <div className="px-5 pb-5 border-t border-dark-100 pt-4 animate-fade-in">
                  <p className="text-dark-600 text-sm leading-relaxed mb-4">{job.desc}</p>
                  <button
                    onClick={() => handleApply(job.title)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-md shadow-primary-600/20"
                  >
                    Apply Now <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* General application */}
        <div className="mt-12 bg-dark-950 rounded-3xl p-8 text-center">
          <p className="font-display text-2xl font-bold text-white mb-2">Don't see your role?</p>
          <p className="text-dark-400 text-sm mb-6">We're always interested in exceptional people. Send us your portfolio and tell us how you can contribute.</p>
          <a href="mailto:careers@trendhive.com" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors">
            Send Open Application <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Careers;
