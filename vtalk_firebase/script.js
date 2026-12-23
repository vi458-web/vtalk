import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDqUfsABE4x6K9FsDCy2sFm3Ko67mQkPEo",
  authDomain: "vtalk-8817.firebaseapp.com",
  projectId: "vtalk-8817",
  storageBucket: "vtalk-8817.firebasestorage.app",
  messagingSenderId: "1047453326025",
  appId: "1:1047453326025:web:8317e9792abff408590b18",
  measurementId: "G-MNT43KQZKY"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const people=[['RS','Riya Sharma'],['AD','Arjun Dev'],['RK','Rahul'],['NP','Neha Patel'],['AS','Aman Singh']];
const demoPosts=[
 {user:'riya_sharma',name:'Riya Sharma',av:'RS',text:'Late night coding + coffee ☕💜',likes:184,img:'linear-gradient(135deg,#211235,#7c3aed,#ec4899)'},
 {user:'vishesh_katre',name:'Vishesh Katare',av:'VK',text:'Building something cool for VTalk 🚀',likes:96,img:'linear-gradient(135deg,#07152b,#2563eb,#06b6d4)'},
 {user:'arjun.dev',name:'Arjun Dev',av:'AD',text:'Small steps. Big products. 🔥',likes:241,img:'linear-gradient(135deg,#351604,#f97316,#facc15)'}
];
let firebasePosts=[];
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function avatar(a){return `<div class="avatar">${a}</div>`}
function esc(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function renderStories(){$('#stories').innerHTML=people.map((p,i)=>`<div class="story">${avatar(p[0])}<div>${i?' '+p[1].split(' ')[0]:'Your story'}</div></div>`).join('')}
function renderSuggestions(){$('#suggestions').innerHTML=people.slice(1,4).map(p=>`<div class="suggest">${avatar(p[0])}<div><b>${p[1].toLowerCase().replace(' ','_')}</b><small>Suggested for you</small></div><button class="follow" onclick="follow(this)">Follow</button></div>`).join('')}
function renderFeed(){
  const all=[...firebasePosts,...demoPosts];
  $('#feed').innerHTML=all.map((p,i)=>`<article class="post"><div class="posthead">${avatar(esc(p.av||'VK'))}<div><b>${esc(p.user||'user')}</b><small>${p.createdAt?'Just now':(i%2?'2h':'18m')} · ◉</small></div><button class="more">•••</button></div><div class="postimg" style="background:${p.img||'linear-gradient(135deg,#271344,#7c3aed,#db2777)'}"></div><div class="postbody"><div class="actions"><button class="like" onclick="like(this)">♡</button><button onclick="comment()">◯</button><button onclick="share()">⌁</button><button style="margin-left:auto">♧</button></div><b class="likecount">${Number(p.likes||0)} likes</b><div class="caption"><b>${esc(p.user||'user')}</b> ${esc(p.text||'')}</div><div class="comments" onclick="comment()">View all comments</div></div></article>`).join('');
}
function renderGrid(id){$(id).innerHTML=Array.from({length:12},(_,i)=>`<div class="tile" title="VTalk post ${i+1}"></div>`).join('')}
function nav(page){$$('.page').forEach(x=>x.classList.remove('active-page'));$('#'+page).classList.add('active-page');$$('.nav').forEach(x=>x.classList.toggle('active',x.dataset.page===page));window.scrollTo(0,0)}
$$('[data-page]').forEach(b=>b.onclick=()=>nav(b.dataset.page));
function toast(t){let x=$('#toast');x.textContent=t;x.classList.add('show');setTimeout(()=>x.classList.remove('show'),1800)}
function like(b){b.classList.toggle('liked');b.textContent=b.classList.contains('liked')?'♥':'♡';let c=b.closest('.post').querySelector('.likecount'),n=parseInt(c.textContent)||0;c.textContent=(n+(b.classList.contains('liked')?1:-1))+' likes';toast(b.classList.contains('liked')?'Post liked ❤️':'Like removed')}
function comment(){toast('Comments are ready — next we can store them in Firestore')}
function share(){navigator.clipboard?.writeText(location.href);toast('Post link copied!')}
function follow(b){b.textContent=b.textContent==='Follow'?'Following':'Follow';toast(b.textContent==='Following'?'Following user':'Unfollowed')}
window.like=like;window.comment=comment;window.share=share;window.follow=follow;

$('#composer').onclick=()=>$('#postModal').classList.add('show');$('#openPost').onclick=()=>$('#postModal').classList.add('show');$('#closePost').onclick=()=>$('#postModal').classList.remove('show');
$('#publish').onclick=async()=>{
  const t=$('#postText').value.trim();
  if(!t){toast('Write something first');return}
  const user=auth.currentUser;
  if(!user){toast('Login first to publish online');openAuth(false);return}
  try{
    await addDoc(collection(db,'posts'),{uid:user.uid,user:user.displayName||user.email.split('@')[0],name:user.displayName||'VTalk User',av:(user.displayName||'VK').slice(0,2).toUpperCase(),text:t,likes:0,img:'linear-gradient(135deg,#271344,#7c3aed,#db2777)',createdAt:serverTimestamp()});
    $('#postText').value='';$('#postModal').classList.remove('show');nav('home');toast('Post published online 🎉');
  }catch(e){console.error(e);toast('Firestore setup required — see instructions')}
};

$('#sendMsg').onclick=sendMsg;$('#msgInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendMsg()});function sendMsg(){let x=$('#msgInput'),v=x.value.trim();if(!v)return;$('#messagesBox').insertAdjacentHTML('beforeend',`<div class="bubble me">${esc(v)}</div>`);x.value='';setTimeout(()=>$('#messagesBox').insertAdjacentHTML('beforeend','<div class="bubble other">Nice! 😄</div>'),700)}
$('#themeBtn').onclick=()=>{document.body.classList.toggle('light');toast('Theme toggled')};
function doSearch(v){nav('search');let q=v.toLowerCase();let found=people.filter(p=>p[1].toLowerCase().includes(q));$('#searchResults').innerHTML=found.length?found.map(p=>`<div class="person">${avatar(p[0])}<div><b>${p[1]}</b><small>@${p[1].toLowerCase().replace(' ','_')}</small></div></div>`).join(''):`<p>No results for "${esc(v)}"</p>`}
$('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value)doSearch(e.target.value)});$('#searchPage').addEventListener('input',e=>{if(e.target.value)doSearch(e.target.value)});

// Authentication UI
let signupMode=false;
function openAuth(signup=false){signupMode=signup;$('#authModal').classList.add('show');$('#authTitle').textContent=signup?'Create your VTalk account':'Login to VTalk';$('#authSubmit').textContent=signup?'Create account':'Login';$('#authSwitch').textContent=signup?'Already have an account? Login':'Create a new account';$('#authName').style.display=signup?'block':'none';$('#authStatus').textContent=''}
$('#authBtn').onclick=()=>auth.currentUser?signOut(auth):openAuth(false);
$('#closeAuth').onclick=()=>$('#authModal').classList.remove('show');
$('#authSwitch').onclick=()=>openAuth(!signupMode);
$('#authSubmit').onclick=async()=>{
  const email=$('#authEmail').value.trim(),pass=$('#authPassword').value,name=$('#authName').value.trim();
  if(!email||pass.length<6){$('#authStatus').textContent='Enter a valid email and password (6+ characters).';return}
  try{
    if(signupMode){const c=await createUserWithEmailAndPassword(auth,email,pass);if(name)await updateProfile(c.user,{displayName:name});toast('Account created 🎉');}
    else{await signInWithEmailAndPassword(auth,email,pass);toast('Welcome back 👋')}
    $('#authModal').classList.remove('show');
  }catch(e){console.error(e);$('#authStatus').textContent=e.message.replace('Firebase: ','')}
};

onAuthStateChanged(auth,user=>{
  if(user){
    $('#authBtn').textContent='Logout';
    const label=user.displayName||user.email?.split('@')[0]||'VTalk User';
    const av=(user.displayName||'VK').slice(0,2).toUpperCase();
    document.querySelectorAll('.avatar.small').forEach(x=>x.textContent=av);
    document.querySelector('.composer button').textContent=`What's on your mind, ${label}?`;
  }else{
    $('#authBtn').textContent='Login';
    document.querySelectorAll('.avatar.small').forEach(x=>x.textContent='VK');
    document.querySelector('.composer button').textContent="What's on your mind, Vishesh?";
  }
});

// Realtime Firestore feed. If Firestore is not enabled yet, the demo feed remains visible.
try{
  const q=query(collection(db,'posts'),orderBy('createdAt','desc'));
  onSnapshot(q,snap=>{firebasePosts=snap.docs.map(d=>({id:d.id,...d.data()}));renderFeed()},err=>console.warn('Firestore:',err.message));
}catch(e){console.warn(e)}

renderStories();renderSuggestions();renderFeed();renderGrid('#exploreGrid');renderGrid('#profileGrid');
