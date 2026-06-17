(async ()=>{
  try{
    const res = await fetch('http://localhost:5002/api/auth/register',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({name:'TestUser', email:'testuser@example.com', password:'123456', role:'student'})
    });
    console.log('status', res.status);
    const text = await res.text();
    console.log(text);
  }catch(e){ console.error('err', e.message); }
})();
