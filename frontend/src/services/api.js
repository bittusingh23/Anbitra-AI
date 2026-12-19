export async function api(path, body, method = body === undefined ? 'GET' : 'POST') {
  const token = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');
  const headers = token ? {Authorization: `Bearer ${token}`} : {};
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type']='application/json';
  const res = await fetch((import.meta.env.VITE_API_URL === '/' ? '' : (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'))+path,{method,headers,body:body instanceof FormData?body:body===undefined?undefined:JSON.stringify(body)});
  if (res.status === 401 && token && !path.endsWith("/login")) { logout(); window.location.assign("/login"); }
  const data=await res.json();
  if (!res.ok) throw new Error(typeof data.detail==='string'?data.detail:JSON.stringify(data.detail || 'Request failed'));
  return data;
}
export const ai = async (kind,topic,options={}) => (await api('/api/ai/'+kind,{topic,options})).result;
export function logout(){sessionStorage.removeItem('access_token');localStorage.removeItem('access_token');}
