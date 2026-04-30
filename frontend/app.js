const API = "https://voting-backend-cx4x.onrender.com/api";

/* ================= UI SWITCH ================= */
function showRegister(){
document.getElementById("registerBox").classList.remove("hidden");
document.getElementById("loginBox").classList.add("hidden");
}

function showLogin(){
document.getElementById("loginBox").classList.remove("hidden");
document.getElementById("registerBox").classList.add("hidden");
}

/* ================= LOGIN ================= */
async function login(){

try{

let username = document.getElementById("loginUser").value.trim();
let password = document.getElementById("loginPass").value.trim();

if(!username || !password){
alert("Enter username and password");
return;
}

let res = await fetch(`${API}/auth/login`,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({username,password})
});

if(!res.ok) throw new Error("Server error");

let data = await res.json();

if(data.msg !== "Success"){
alert(data.msg);
return;
}

localStorage.setItem("currentUser", JSON.stringify(data.user));

location = data.user.role === "admin" ? "admin.html" : "voter.html";

}catch(err){
console.error(err);
alert("Login failed. Check server.");
}
}

/* ================= REGISTER ================= */
async function register(){

try{

let voterId = document.getElementById("regId").value.trim();
let username = document.getElementById("regUser").value.trim();
let password = document.getElementById("regPass").value.trim();
let mobile = document.getElementById("regMobile").value.trim();

if(!voterId || !username || !password || !mobile){
alert("Please fill all fields");
return;
}

let res = await fetch(`${API}/auth/register`,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
voterId,
username,
password,
mobile
})
});

if(!res.ok) throw new Error("Server not responding");

let data = await res.json();

alert(data.msg);

/* clear form */
document.getElementById("regId").value="";
document.getElementById("regUser").value="";
document.getElementById("regPass").value="";
document.getElementById("regMobile").value="";

/* switch to login */
showLogin();

}catch(err){
console.error(err);
alert("Registration failed. Check backend.");
}
}

/* ================= ADMIN ================= */
async function loadAdmin(){
await loadCandidates();
await loadResults();
}

async function startElection(){
await fetch(`${API}/election/start`,{method:"POST"});
alert("Election Started");
}

async function stopElection(){
await fetch(`${API}/election/stop`,{method:"POST"});
alert("Election Stopped");
loadResults();
}

/* ADD CANDIDATE */
async function addCandidate(){

let name = document.getElementById("cname").value.trim();

if(!name){
alert("Enter candidate name");
return;
}

await fetch(`${API}/candidates`,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name,
party: document.getElementById("cparty").value,
motto: document.getElementById("cmotto").value,
schemes: document.getElementById("cschemes").value,
benefits: document.getElementById("cbenefits").value
})
});

clearCandidateForm();
loadCandidates();
}

/* CLEAR FORM */
function clearCandidateForm(){
document.getElementById("cname").value="";
document.getElementById("cparty").value="";
document.getElementById("cmotto").value="";
document.getElementById("cschemes").value="";
document.getElementById("cbenefits").value="";
}

/* LOAD CANDIDATES */
async function loadCandidates(){

let res = await fetch(`${API}/candidates`);
let data = await res.json();

let list = document.getElementById("candidateList");
if(!list) return;

list.innerHTML="";

data.forEach(c=>{
list.innerHTML+=`
<div>
<b>${c.name}</b>
<button onclick="deleteCandidate('${c._id}')">Delete</button>
</div>
`;
});
}

/* DELETE */
async function deleteCandidate(id){
await fetch(`${API}/candidates/${id}`,{method:"DELETE"});
loadCandidates();
}

/* ================= VOTER ================= */
async function loadVoter(){

let user = JSON.parse(localStorage.getItem("currentUser"));

if(!user){
location="index.html";
return;
}

/* PROFILE */
document.getElementById("profile").innerHTML=`
<b>ID:</b> ${user.voterId}<br>
<b>Name:</b> ${user.username}<br>
<b>Mobile:</b> ${user.mobile}
`;

/* FETCH DATA */
let [cRes, eRes] = await Promise.all([
fetch(`${API}/candidates`),
fetch(`${API}/election`)
]);

let candidates = await cRes.json();
let election = await eRes.json();

let votingArea = document.getElementById("votingArea");

/* SHOW MESSAGE IF NOT ACTIVE */
if(!election || !election.running){
votingArea.innerHTML = "<h3 style='color:red'>Election Not Active</h3>";
}else{
votingArea.innerHTML = "";
}

votingArea.innerHTML += '<div class="candidate-grid"></div>';
let grid = votingArea.querySelector(".candidate-grid");

if(candidates.length === 0){
votingArea.innerHTML="<h3>No Candidates Available</h3>";
return;
}

candidates.forEach(c=>{

let btn = "";

/* ✅ FIXED LOGIC */
if(user.voted){
btn = `<button disabled>You Already Voted</button>`;
}
else if(!election || !election.running){
btn = `<button disabled>Election Not Active</button>`;
}
else{
btn = `<button onclick="vote('${c._id}')">Vote</button>`;
}

/* ✅ FULL DETAILS ALWAYS VISIBLE */
grid.innerHTML+=`
<div class="candidate-card">

<h4>${c.name}</h4>

<p><b>Party:</b> ${c.party}</p>
<p><b>Motto:</b> ${c.motto}</p>

<p><b>Schemes:</b></p>
<p>${c.schemes || "-"}</p>

<p><b>Benefits:</b></p>
<p>${c.benefits || "-"}</p>

${btn}

</div>
`;
});

}

/* ================= VOTE ================= */
async function vote(id){

let user = JSON.parse(localStorage.getItem("currentUser"));

let res = await fetch(`${API}/vote`,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
userId:user._id,
candidateId:id
})
});

let data = await res.json();

alert(data.msg);

if(data.msg === "Vote successful"){
user.voted = true;
localStorage.setItem("currentUser", JSON.stringify(user));
}

location.reload();
}

/* ================= RESULTS ================= */
async function loadResults(){

let res = await fetch(`${API}/candidates`);
let data = await res.json();

let box = document.getElementById("results");
if(!box) return;

box.innerHTML="";

let total = data.reduce((a,b)=>a+b.votes,0);

data.forEach(c=>{
let percent = total ? (c.votes/total)*100 : 0;

box.innerHTML+=`
<b>${c.name}</b> (${c.votes})
<div class="bar" style="width:${percent}%"></div>
`;
});
}

/* AUTO REFRESH */
setInterval(loadResults,2000);

/* ================= LOGOUT ================= */
function logout(){
localStorage.removeItem("currentUser");
location="index.html";
}