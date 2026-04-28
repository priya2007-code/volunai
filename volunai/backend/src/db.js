import { Low, JSONFile } from 'lowdb'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const file = join(__dirname, '../db.json')

const defaultData = {
  users: [],
  opportunities: [
    { id:"opp1", title:"After-School Tutoring Program", organization:"Teach Forward Foundation", category:"Education", description:"Help underprivileged students aged 8-14 with math, science, and reading. You'll work in small groups of 3-5 students, designing fun activities and tracking their progress. Training provided.", skills:["teaching","communication","patience","mathematics"], location:"Nandambakkam, Chennai", lat:13.0082, lng:80.1892, distance_km:1.2, schedule:"Weekends, 10am - 1pm", commitment:"3 months", spots_total:10, spots_filled:7, status:"open", image_emoji:"📚", created_at:"2025-01-01T00:00:00Z", applicants:[] },
    { id:"opp2", title:"Community Health Awareness Drive", organization:"HealthBridge NGO", category:"Health", description:"Conduct door-to-door health awareness campaigns in low-income neighborhoods. Topics include nutrition, hygiene, and preventive care. Medical knowledge not required — we train you.", skills:["communication","empathy","public speaking","health awareness"], location:"Porur, Chennai", lat:13.0360, lng:80.1572, distance_km:3.8, schedule:"Saturdays, 8am - 12pm", commitment:"1 month", spots_total:15, spots_filled:9, status:"open", image_emoji:"🏥", created_at:"2025-01-02T00:00:00Z", applicants:[] },
    { id:"opp3", title:"Digital Literacy for Seniors", organization:"Silver Connect Trust", category:"Technology", description:"Teach elderly citizens how to use smartphones, video calls, and digital payments. Extremely rewarding — you help seniors stay connected with family. Patience and clear communication essential.", skills:["technology","patience","communication","teaching"], location:"Adambakkam, Chennai", lat:12.9886, lng:80.2027, distance_km:2.1, schedule:"Tuesday & Thursday evenings, 5-7pm", commitment:"2 months", spots_total:8, spots_filled:3, status:"open", image_emoji:"💻", created_at:"2025-01-03T00:00:00Z", applicants:[] },
    { id:"opp4", title:"Park & Lake Restoration Drive", organization:"Green Chennai Initiative", category:"Environment", description:"Join weekend cleanup and restoration drives at Pallikaranai marshland and local parks. Activities include waste collection, native plant saplings, and water quality testing.", skills:["physical fitness","teamwork","environment","dedication"], location:"Pallikaranai, Chennai", lat:12.9290, lng:80.2116, distance_km:5.5, schedule:"Sundays, 6am - 10am", commitment:"Ongoing", spots_total:30, spots_filled:18, status:"open", image_emoji:"🌿", created_at:"2025-01-04T00:00:00Z", applicants:[] },
    { id:"opp5", title:"Women Entrepreneurship Mentorship", organization:"Shakti Business Collective", category:"Business", description:"Mentor women entrepreneurs from rural backgrounds on business basics: accounting, marketing, and digital payments. Share your skills to help them grow sustainable livelihoods.", skills:["business","mentoring","finance","marketing","communication"], location:"Tambaram, Chennai", lat:12.9249, lng:80.1000, distance_km:8.2, schedule:"Flexible — 2-3 hours/week", commitment:"3 months", spots_total:12, spots_filled:5, status:"open", image_emoji:"💼", created_at:"2025-01-05T00:00:00Z", applicants:[] },
    { id:"opp6", title:"Animal Shelter Care & Adoption", organization:"Chennai Paws Rescue", category:"Animal Welfare", description:"Help care for rescued dogs and cats at our shelter. Activities include feeding, socialization, veterinary assistance, and helping with adoption drives. Must love animals!", skills:["animal care","empathy","physical activity","veterinary basics"], location:"Chrompet, Chennai", lat:12.9516, lng:80.1462, distance_km:6.7, schedule:"Any 2 days/week, 8am-11am", commitment:"Ongoing", spots_total:20, spots_filled:11, status:"open", image_emoji:"🐾", created_at:"2025-01-06T00:00:00Z", applicants:[] },
    { id:"opp7", title:"Coding Bootcamp for Street Kids", organization:"Code4Change India", category:"Technology", description:"Teach basic programming (Scratch/Python) to children from underprivileged backgrounds aged 12-18. Curriculum provided. You bring enthusiasm and patience. Transform futures through code.", skills:["programming","teaching","patience","python","communication"], location:"Guindy, Chennai", lat:13.0067, lng:80.2206, distance_km:4.1, schedule:"Saturdays, 2pm - 5pm", commitment:"2 months", spots_total:6, spots_filled:2, status:"open", image_emoji:"🖥️", created_at:"2025-01-07T00:00:00Z", applicants:[] },
    { id:"opp8", title:"Food Distribution Network", organization:"No Hunger Chennai", category:"Food & Nutrition", description:"Help sort, pack, and distribute cooked meals to daily wage workers and homeless individuals. Early morning drives (6am-9am). Physically active role requiring punctuality and teamwork.", skills:["teamwork","physical fitness","empathy","time management"], location:"Vadapalani, Chennai", lat:13.0524, lng:80.2119, distance_km:7.3, schedule:"Mon/Wed/Fri, 6am - 9am", commitment:"Ongoing", spots_total:25, spots_filled:20, status:"open", image_emoji:"🍱", created_at:"2025-01-08T00:00:00Z", applicants:[] }
  ],
  applications: []
}

let db

export async function getDb() {
  if (!db) {
    const adapter = new JSONFile(file)
    db = new Low(adapter, defaultData)
    await db.read()
    if (!db.data || !db.data.opportunities || db.data.opportunities.length === 0) {
      db.data = defaultData
      await db.write()
    }
  }
  return db
}
