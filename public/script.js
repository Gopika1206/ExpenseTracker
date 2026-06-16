let userId = localStorage.getItem("userId");

// ================= LOGIN =================
function login(){
    fetch("/login",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({
            username:username.value,
            password:password.value
        })
    })
    .then(res=>res.text())
    .then(data=>{
        if(data==="fail"){
            alert("Invalid credentials ❌");
        }else{
            localStorage.setItem("userId", data);
            window.location.href="/dashboard.html";
        }
    });
}

// ================= REGISTER =================
function register(){
    fetch("/register",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({
            username:username.value,
            password:password.value
        })
    })
    .then(res=>res.text())
    .then(data=>{
        if(data==="exists"){
            alert("User already registered ❌");
        }else{
            alert("Registered successfully ✅");
            window.location.href="/login.html";
        }
    });
}

// ================= LOGOUT =================
function logout(){
    localStorage.removeItem("userId");
    window.location.href="/login.html";
}

// ================= SWITCH SECTIONS =================
function showSection(id){
    document.querySelectorAll(".section").forEach(s=>s.style.display="none");
    document.getElementById(id).style.display="block";

    if(id==="monthly") loadExpenses();
    if(id==="yearly") loadYearly();
}

// ================= ADD =================
function addExpense(){
    fetch("/add",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({
            amount:amount.value,
            category:category.value,
            user_id:userId
        })
    })
    .then(()=>loadExpenses());
}

// ================= LOAD MONTHLY =================
function loadExpenses(){
 fetch("/expenses/" + userId)
 .then(res=>res.json())
 .then(data=>{
    let table=document.getElementById("table");

    table.innerHTML="<tr><th>S.No</th><th>Category</th><th>Amount</th></tr>";

    let count=1;

    data.forEach(e=>{
        table.innerHTML+=`
        <tr>
        <td>${count++}</td>
        <td>${e.category}</td>
        <td>${e.amount}</td>
        </tr>`;
    });
 });
}

// ================= SHOW TOTAL =================
function showTotal(){
 fetch("/expenses/" + userId)
 .then(res=>res.json())
 .then(data=>{
    let total = 0;

    data.forEach(e=>{
        total += Number(e.amount);
    });

    document.getElementById("total").innerText = total;
 });
}

// ================= YEARLY =================
function loadYearly(){
    fetch("/yearly/" + userId)
    .then(res => res.json())
    .then(data => {
        let table = document.getElementById("yearTable");

        table.innerHTML = "<tr><th>Year</th><th>Total</th></tr>";

        data.forEach(e => {
            table.innerHTML += `
            <tr>
                <td>${e.year}</td>
                <td>${e.total}</td>
            </tr>`;
        });
    });
}