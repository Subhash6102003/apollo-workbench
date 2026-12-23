/**
 * Seeded B2B Sample Dataset (100% synthetic demo records)
 */
window.MERIDIAN_DATA = {
  companies: [
    { id: 'c1', name: 'Kaveri Pay', domain: 'kaveripay.io', industry: 'Fintech', employees: '180', funding: 'Series B ($24M)', location: 'India', intent: 'High', stack: ['Stripe', 'Postgres', 'Segment', 'HubSpot'] },
    { id: 'c2', name: 'Northstar Ops', domain: 'northstarops.com', industry: 'SaaS', employees: '420', funding: 'Series C ($62M)', location: 'United States', intent: 'High', stack: ['AWS', 'Snowflake', 'Salesforce', 'Okta'] },
    { id: 'c3', name: 'Vektor Grid', domain: 'vektorgrid.ai', industry: 'AI Infra', employees: '95', funding: 'Series A ($15M)', location: 'Germany', intent: 'High', stack: ['Kubernetes', 'Datadog', 'Linear', 'PostHog'] },
    { id: 'c4', name: 'Helios Health', domain: 'helioshealth.co', industry: 'HealthTech', employees: '610', funding: 'Series D ($98M)', location: 'United Kingdom', intent: 'Medium', stack: ['GCP', 'BigQuery', 'Zendesk', 'Slack'] },
    { id: 'c5', name: 'Arbor Freight', domain: 'arborfreight.com', industry: 'Logistics', employees: '310', funding: 'Series B ($29M)', location: 'United States', intent: 'Medium', stack: ['SAP', 'React', 'Snowflake', 'Twilio'] },
    { id: 'c6', name: 'Saffron Cloud', domain: 'saffroncloud.in', industry: 'SaaS', employees: '140', funding: 'Series A ($11M)', location: 'India', intent: 'High', stack: ['Next.js', 'Supabase', 'PostHog', 'Apollo'] },
    { id: 'c7', name: 'Meridian Bio', domain: 'meridianbio.sg', industry: 'HealthTech', employees: '230', funding: 'Series B ($31M)', location: 'Singapore', intent: 'Low', stack: ['Azure', 'PowerBI', 'Jira', 'Notion'] },
    { id: 'c8', name: 'Fieldwork AI', domain: 'fieldwork.dev', industry: 'AI Infra', employees: '62', funding: 'Seed ($5.5M)', location: 'United States', intent: 'High', stack: ['Vercel', 'ClickHouse', 'Stripe', 'Resend'] },
  ],
  people: [
    { id: 'p1', name: 'Ananya Rao', title: 'VP of Revenue Operations', seniority: 'VP', companyId: 'c1', email: 'ananya.rao@kaveripay.io', mobile: '+91 98201 44120', status: 'Verified', location: 'India', intent: 'High' },
    { id: 'p2', name: 'Marcus Chen', title: 'Chief Revenue Officer', seniority: 'C-Suite', companyId: 'c2', email: 'm.chen@northstarops.com', mobile: '+1 (415) 555-0194', status: 'Verified', location: 'United States', intent: 'High' },
    { id: 'p3', name: 'Lukas Weber', title: 'Head of Growth', seniority: 'Head', companyId: 'c3', email: 'lukas@vektorgrid.ai', mobile: '+49 170 555 8821', status: 'Verified', location: 'Germany', intent: 'High' },
    { id: 'p4', name: 'Priya Nair', title: 'Director of Partnerships', seniority: 'Director', companyId: 'c1', email: 'priya@kaveripay.io', mobile: '+91 98450 22910', status: 'Catch-all', location: 'India', intent: 'Medium' },
    { id: 'p5', name: 'Hannah Abbott', title: 'VP of Sales Enablement', seniority: 'VP', companyId: 'c4', email: 'h.abbott@helioshealth.co', mobile: '+44 7700 900412', status: 'Verified', location: 'United Kingdom', intent: 'Medium' },
    { id: 'p6', name: 'David Morales', title: 'Director of Demand Gen', seniority: 'Director', companyId: 'c5', email: 'dmorales@arborfreight.com', mobile: '+1 (312) 555-0148', status: 'Verified', location: 'United States', intent: 'Medium' },
    { id: 'p7', name: 'Siddharth Verma', title: 'Co-Founder & CEO', seniority: 'C-Suite', companyId: 'c6', email: 'sid@saffroncloud.in', mobile: '+91 99100 33841', status: 'Verified', location: 'India', intent: 'High' },
    { id: 'p8', name: 'Mei Lin Tan', title: 'Head of Commercial Ops', seniority: 'Head', companyId: 'c7', email: 'meilin@meridianbio.sg', mobile: '+65 9123 4567', status: 'Unverified', location: 'Singapore', intent: 'Low' },
    { id: 'p9', name: 'Rachel Kim', title: 'VP of Marketing', seniority: 'VP', companyId: 'c2', email: 'rachel.kim@northstarops.com', mobile: '+1 (415) 555-0177', status: 'Verified', location: 'United States', intent: 'High' },
    { id: 'p10', name: 'Owen Brooks', title: 'Outbound Sales Manager', seniority: 'Manager', companyId: 'c8', email: 'owen@fieldwork.dev', mobile: '+1 (650) 555-0131', status: 'Verified', location: 'United States', intent: 'High' },
    { id: 'p11', name: 'Elena Fischer', title: 'Director of GTM Systems', seniority: 'Director', companyId: 'c3', email: 'elena@vektorgrid.ai', mobile: '+49 160 555 4410', status: 'Catch-all', location: 'Germany', intent: 'Medium' },
    { id: 'p12', name: 'Vikram Deshmukh', title: 'Head of Enterprise Sales', seniority: 'Head', companyId: 'c6', email: 'vikram@saffroncloud.in', mobile: '+91 98220 77312', status: 'Verified', location: 'India', intent: 'High' },
    { id: 'p13', name: 'Claire Bennett', title: 'Revenue Ops Manager', seniority: 'Manager', companyId: 'c4', email: 'claire.b@helioshealth.co', mobile: '+44 7700 900891', status: 'Verified', location: 'United Kingdom', intent: 'Low' },
    { id: 'p14', name: 'Jason Patel', title: 'Chief Operating Officer', seniority: 'C-Suite', companyId: 'c8', email: 'jason@fieldwork.dev', mobile: '+1 (650) 555-0182', status: 'Verified', location: 'United States', intent: 'High' },
  ],
  lists: [
    { id: 'l1', name: 'Q4 High-Intent RevOps', contactIds: ['p1', 'p2', 'p9', 'p12'] },
    { id: 'l2', name: 'India SaaS Founders', contactIds: ['p7', 'p4'] },
  ],
  sequences: [
    { id: 's1', name: 'Founders Q4 Outbound', status: 'Active', steps: 4, enrolled: 42, openRate: '48.2%', replyRate: '11.4%' },
    { id: 's2', name: 'RevOps Tech-Stack Trigger', status: 'Active', steps: 3, enrolled: 27, openRate: '53.1%', replyRate: '14.8%' },
    { id: 's3', name: 'Series B Re-Engagement', status: 'Paused', steps: 5, enrolled: 19, openRate: '34.0%', replyRate: '6.2%' },
  ],
};
