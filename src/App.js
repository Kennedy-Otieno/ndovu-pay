import React, { useEffect, useState, useCallback } from 'react';

function App() {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', position: '', salary: '', customDeductions: {} });
  const [tempDeduction, setTempDeduction] = useState({ name: '', amount: '' });

  const API_URL = 'http://localhost:8080/api/employees';

  // HELPER: Create Basic Auth Header using your properties credentials
  const getHeaders = () => {
    const headers = new Headers();
    headers.set('Authorization', 'Basic ' + btoa('kennedy:Xmjyag@1564'));
    headers.set('Content-Type', 'application/json');
    return headers;
  };

  const fetchEmployees = useCallback(() => {
    fetch(API_URL, { headers: getHeaders() })
      .then(res => {
        if(!res.ok) throw new Error("Unauthorized - Check Backend Credentials");
        return res.json();
      })
      .then(data => setEmployees(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const addDeductionToList = () => {
    if (tempDeduction.name && tempDeduction.amount) {
      setFormData({
        ...formData,
        customDeductions: { 
          ...formData.customDeductions, 
          [tempDeduction.name]: parseFloat(tempDeduction.amount) 
        }
      });
      setTempDeduction({ name: '', amount: '' });
    }
  };

  const removeDeduction = (key) => {
    const updated = { ...formData.customDeductions };
    delete updated[key];
    setFormData({ ...formData, customDeductions: updated });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch(formData.id ? `${API_URL}/${formData.id}` : API_URL, {
      method: formData.id ? 'PUT' : 'POST',
      headers: getHeaders(),
      body: JSON.stringify(formData)
    }).then(() => {
      fetchEmployees();
      setShowForm(false);
      setFormData({ id: null, name: '', position: '', salary: '', customDeductions: {} });
    });
  };

  const printPayslip = (emp) => {
    const win = window.open('', '_blank');
    const customRows = Object.entries(emp.customDeductions || {}).map(([name, amt]) => 
      `<tr><td style="padding:8px">${name}</td><td style="text-align:right; color:red;">- ${amt.toLocaleString()}</td></tr>`).join('');

    win.document.write(`
      <div style="font-family: Arial; padding: 40px; border: 3px solid #1e3a8a; max-width: 550px; margin: auto;">
        <h1 style="color:#1e3a8a; text-align:center;">🐘 NDOVU PAY</h1>
        <hr/>
        <p><strong>Employee:</strong> ${emp.name}</p>
        <p><strong>Role:</strong> ${emp.position}</p>
        <table style="width:100%; border-collapse:collapse;">
          <tr style="background:#f1f5f9"><td style="padding:10px">Gross Salary</td><td style="text-align:right">KES ${emp.salary.toLocaleString()}</td></tr>
          ${customRows}
          <tr style="font-weight:bold; border-top:2px solid #1e3a8a; font-size:1.2em;">
            <td style="padding:15px 10px">NET PAY</td><td style="text-align:right; color:green">KES ${emp.netPay.toLocaleString()}</td>
          </tr>
        </table>
      </div>
    `);
    win.document.close(); win.print();
  };

  const totalPayroll = employees.reduce((sum, e) => sum + (e.salary || 0), 0);

  return (
    <div style={{ padding: '40px', background: '#f8fafc', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
          <h1>🐘 Ndovu Pay <small style={{fontSize:'14px', color:'#94a3b8'}}>Enterprise v3.0</small></h1>
          <div style={{ background: 'white', padding: '15px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>MONTHLY GROSS</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e3a8a' }}>KES {totalPayroll.toLocaleString()}</div>
          </div>
        </header>

        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
          <input type="text" placeholder="Search..." style={{ flex: 3, padding: '15px', borderRadius: '12px', border: '1px solid #ddd' }} onChange={(e) => setSearchTerm(e.target.value)} />
          <button onClick={() => setShowForm(!showForm)} style={{ flex: 1, backgroundColor: '#1e3a8a', color: 'white', borderRadius: '12px', cursor: 'pointer', border:'none' }}>
            {showForm ? 'Cancel' : '+ Onboard'}
          </button>
        </div>

        {showForm && (
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', marginBottom: '30px' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <input required placeholder="Name" style={{padding:'10px'}} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                <input required placeholder="Role" style={{padding:'10px'}} value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} />
                <input required type="number" placeholder="Salary" style={{padding:'10px'}} value={formData.salary} onChange={e => setFormData({...formData, salary: parseFloat(e.target.value)})} />
              </div>
              <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input placeholder="Deduction Name" value={tempDeduction.name} onChange={e => setTempDeduction({...tempDeduction, name: e.target.value})} />
                  <input type="number" placeholder="Amount" value={tempDeduction.amount} onChange={e => setTempDeduction({...tempDeduction, amount: e.target.value})} />
                  <button type="button" onClick={addDeductionToList} style={{background:'#10b981', color:'white', border:'none', padding:'5px 15px'}}>Add</button>
                </div>
                <div style={{marginTop:'10px'}}>
                  {Object.entries(formData.customDeductions).map(([name, amt]) => (
                    <span key={name} style={{ background: '#1e3a8a', color: 'white', padding: '5px 10px', borderRadius: '15px', marginRight:'5px', fontSize:'12px' }}>
                      {name}: {amt} <button type="button" onClick={()=>removeDeduction(name)} style={{color:'red', border:'none', background:'none', cursor:'pointer'}}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              <button type="submit" style={{ marginTop: '20px', width: '100%', padding: '15px', background: '#10b981', color: 'white', border:'none', borderRadius: '12px', fontWeight:'bold' }}>Save Record</button>
            </form>
          </div>
        )}

        <div style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f1f5f9' }}>
              <tr><th style={{padding:'15px', textAlign:'left'}}>Employee</th><th style={{padding:'15px', textAlign:'left'}}>Gross</th><th style={{padding:'15px', textAlign:'left'}}>Net Pay</th><th style={{padding:'15px', textAlign:'center'}}>Actions</th></tr>
            </thead>
            <tbody>
              {employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '15px' }}><strong>{e.name}</strong><br/>{e.position}</td>
                  <td style={{ padding: '15px' }}>KES {e.salary?.toLocaleString()}</td>
                  <td style={{ padding: '15px', color: '#059669', fontWeight: 'bold' }}>KES {e.netPay?.toLocaleString()}</td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    <button onClick={() => printPayslip(e)} style={{ marginRight:'5px' }}>Print</button>
                    <button onClick={() => fetch(`${API_URL}/${e.id}`, {method:'DELETE', headers:getHeaders()}).then(fetchEmployees)} style={{ color: 'red' }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;