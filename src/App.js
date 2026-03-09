import React, { useEffect, useState } from 'react';

function App() {
  // 1. Initial State
  const [employees, setEmployees] = useState([
    { id: 1, name: "Kennedy Otieno", position: "Manager", salary: 50000, netPay: 50000, customDeductions: {} },
    { id: 2, name: "Samuel Mwangi", position: "Developer", salary: 45000, netPay: 45000, customDeductions: {} }
  ]);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', position: '', salary: '', customDeductions: {} });
  const [tempDeduction, setTempDeduction] = useState({ name: '', amount: '' });

  // 2. Load from LocalStorage on Startup
  useEffect(() => {
    const saved = localStorage.getItem("ndovu_data");
    if (saved) {
      try {
        setEmployees(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading data", e);
      }
    }
  }, []);

  // 3. Save to LocalStorage whenever employees list changes
  useEffect(() => {
    localStorage.setItem("ndovu_data", JSON.stringify(employees));
  }, [employees]);

  // 4. Edit Logic: Pulls data into form and scrolls up
  const handleEdit = (emp) => {
    setFormData({ ...emp });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  // 5. Submit Logic: Handles both New and Edited records
  const handleSubmit = (e) => {
    e.preventDefault();
    const totalDeductions = Object.values(formData.customDeductions || {}).reduce((a, b) => a + b, 0);
    const calculatedNetPay = formData.salary - totalDeductions;
    
    const recordToSave = { 
      ...formData, 
      id: formData.id || Date.now(), 
      netPay: calculatedNetPay 
    };

    if (formData.id) {
      // Logic for UPDATING existing employee
      setEmployees(employees.map(emp => emp.id === formData.id ? recordToSave : emp));
    } else {
      // Logic for ADDING new employee
      setEmployees([...employees, recordToSave]);
    }

    setShowForm(false);
    setFormData({ id: null, name: '', position: '', salary: '', customDeductions: {} });
  };

  const printPayslip = (emp) => {
    const win = window.open('', '_blank');
    const totalDeds = Object.values(emp.customDeductions || {}).reduce((a,b)=>a+b,0);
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
            <td style="padding:15px 10px">NET PAY</td><td style="text-align:right; color:green">KES ${(emp.salary - totalDeds).toLocaleString()}</td>
          </tr>
        </table>
      </div>
    `);
    win.document.close(); 
    win.print();
  };

  const totalPayroll = employees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0);

  return (
    <div style={{ padding: '40px', background: '#f8fafc', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
          <div>
            <h1>🐘 Ndovu Pay <small style={{fontSize:'14px', color:'#94a3b8'}}>v3.0</small></h1>
            <p style={{color: '#64748b'}}>HOD Dashboard</p>
          </div>
          <div style={{ background: 'white', padding: '15px', borderRadius: '15px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>TOTAL MONTHLY GROSS</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e3a8a' }}>KES {totalPayroll.toLocaleString()}</div>
          </div>
        </header>

        <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
          <input type="text" placeholder="Search by name..." style={{ flex: 3, padding: '15px', borderRadius: '12px', border: '1px solid #ddd' }} onChange={(e) => setSearchTerm(e.target.value)} />
          <button onClick={() => { setShowForm(!showForm); if(!showForm) setFormData({id:null, name:'', position:'', salary:'', customDeductions:{}}); }} style={{ flex: 1, backgroundColor: '#1e3a8a', color: 'white', borderRadius: '12px', cursor: 'pointer', border:'none', fontWeight: 'bold' }}>
            {showForm ? 'Close' : '+ Onboard New'}
          </button>
        </div>

        {showForm && (
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', marginBottom: '30px', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }}>
            <h3 style={{marginTop: 0, color: '#1e3a8a'}}>{formData.id ? '🛠️ Editing: ' + formData.name : '📝 New Employee'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <input required placeholder="Name" style={{padding:'12px', borderRadius: '8px', border: '1px solid #ddd'}} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                <input required placeholder="Role" style={{padding:'12px', borderRadius: '8px', border: '1px solid #ddd'}} value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} />
                <input required type="number" placeholder="Salary" style={{padding:'12px', borderRadius: '8px', border: '1px solid #ddd'}} value={formData.salary} onChange={e => setFormData({...formData, salary: parseFloat(e.target.value)})} />
              </div>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input placeholder="Deduction (e.g. NHIF)" style={{padding:'10px', flex: 2}} value={tempDeduction.name} onChange={e => setTempDeduction({...tempDeduction, name: e.target.value})} />
                  <input type="number" placeholder="Amount" style={{padding:'10px', flex: 1}} value={tempDeduction.amount} onChange={e => setTempDeduction({...tempDeduction, amount: e.target.value})} />
                  <button type="button" onClick={addDeductionToList} style={{background:'#10b981', color:'white', border:'none', padding:'10px 20px', borderRadius: '8px', cursor: 'pointer'}}>Add</button>
                </div>
                <div style={{marginTop:'15px', display: 'flex', flexWrap: 'wrap', gap: '8px'}}>
                  {Object.entries(formData.customDeductions || {}).map(([name, amt]) => (
                    <span key={name} style={{ background: '#1e3a8a', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize:'12px' }}>
                      {name}: {amt.toLocaleString()} <button type="button" onClick={()=>removeDeduction(name)} style={{color:'#fda4af', border:'none', background:'none', cursor:'pointer'}}>×</button>
                    </span>
                  ))}
                </div>
              </div>
              <button type="submit" style={{ marginTop: '20px', width: '100%', padding: '15px', background: '#10b981', color: 'white', border:'none', borderRadius: '12px', fontWeight:'bold', cursor: 'pointer' }}>
                {formData.id ? 'UPDATE EMPLOYEE RECORD' : 'SAVE NEW EMPLOYEE'}
              </button>
            </form>
          </div>
        )}

        <div style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f1f5f9' }}>
              <tr>
                <th style={{padding:'20px', textAlign:'left'}}>Employee</th>
                <th style={{padding:'20px', textAlign:'left'}}>Gross Salary</th>
                <th style={{padding:'20px', textAlign:'left'}}>Net Pay</th>
                <th style={{padding:'20px', textAlign:'center'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase())).map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '20px' }}><strong>{e.name}</strong><br/><small style={{color: '#64748b'}}>{e.position}</small></td>
                  <td style={{ padding: '20px' }}>KES {e.salary?.toLocaleString()}</td>
                  <td style={{ padding: '20px', color: '#059669', fontWeight: 'bold' }}>KES {e.netPay?.toLocaleString()}</td>
                  <td style={{ padding: '20px', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(e)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', marginRight: '5px' }}>Edit</button>
                    <button onClick={() => printPayslip(e)} style={{ background: '#64748b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', marginRight: '5px' }}>Print</button>
                    <button onClick={() => { if(window.confirm('Delete ' + e.name + '?')) setEmployees(employees.filter(emp => emp.id !== e.id)) }} style={{ background: 'none', color: '#ef4444', border: '1px solid #ef4444', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button>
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