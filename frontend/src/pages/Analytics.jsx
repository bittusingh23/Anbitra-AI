import { useEffect,useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
export default function Analytics(){
 const [rows,setRows]=useState([]),[user,setUser]=useState(null),[error,setError]=useState('');
 useEffect(()=>{Promise.all([api('/api/auth/me'),api('/api/learning')]).then(([u,r])=>{setUser(u);setRows(r)}).catch(e=>setError(e.message))},[]);
 const courses=[...new Map(rows.filter(r=>r.kind==='course').reverse().map(r=>[r.payload.id,r.payload])).values()];
 const quizzes=rows.filter(r=>r.kind==='quiz_result');
 const stats=[['Courses started',courses.length],['Lessons completed',courses.reduce((n,c)=>n+c.completed,0)],['AI generations',rows.filter(r=>['tutor','notes','roadmap','flashcards','quiz','document'].includes(r.kind)).length],['Average quiz score',quizzes.length?Math.round(quizzes.reduce((n,r)=>n+r.payload.percentage,0)/quizzes.length)+'%':'—']];
 return <div className="space-y-6"><h1 className="text-3xl font-bold">Analytics</h1><section className="bg-indigo-700 text-white rounded-2xl p-8"><h2 className="text-2xl font-bold">Welcome, {user?.full_name || 'learner'}</h2><p>Activity from your latest 200 saved records.</p><Link to="/ai-tutor" className="underline">Open AI Tutor</Link></section>{error&&<p role="alert">{error}</p>}<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([label,value])=><div key={label} className="bg-white border rounded-xl p-5"><p>{label}</p><strong className="text-3xl">{value}</strong></div>)}</div><section className="bg-white border rounded-xl p-5"><h2 className="text-xl font-bold">Recent learning activity</h2>{rows.length===0&&<p>No activity yet.</p>}{rows.slice(0,20).map(r=><div key={r.id} className="border-b py-3 flex justify-between"><span>{r.kind.replaceAll('_',' ')} · {r.payload.request?.topic || r.payload.topic || r.payload.title || ''}</span><span>{new Date(r.created_at).toLocaleDateString()}</span></div>)}</section></div>
}
