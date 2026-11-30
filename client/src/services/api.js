// Accepts VITE_API_URL with or without a trailing /api (and trailing slashes) so requests never hit /api/api.
const API_BASE=(import.meta.env.VITE_API_URL||'http://localhost:5000').trim().replace(/\/+$/,'');
const API_URL=/\/api$/.test(API_BASE)?API_BASE:`${API_BASE}/api`;
export function getToken(){return localStorage.getItem('ix_token')}
export async function api(path,{method='GET',body,auth=true}={}){const headers={};if(body!==undefined)headers['Content-Type']='application/json';if(auth&&getToken())headers.Authorization=`Bearer ${getToken()}`;let response;try{response=await fetch(`${API_URL}${path}`,{method,headers,body:body===undefined?undefined:JSON.stringify(body)})}catch{throw new Error('Cannot reach API. Check backend server and VITE_API_URL.')}const data=await response.json().catch(()=>({message:'Invalid server response'}));if(!response.ok)throw new Error(data.message||`API request failed (${response.status})`);return data}
