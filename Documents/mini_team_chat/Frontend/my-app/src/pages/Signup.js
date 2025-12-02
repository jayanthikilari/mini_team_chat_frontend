import React, {useState} from 'react';
import API from '../api';
import { saveAuth } from '../utils/auth';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup(){
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e)=>{
    e.preventDefault();
    try{
      const res = await API.post('/auth/register',{ name, email, password });
      saveAuth(res.data);
      nav('/');
    } catch(err){
      alert(err.response?.data?.msg || 'Signup failed');
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-box">
        <h2>Sign Up</h2>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)}/>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/>
        <button>Sign Up</button>
        <p>Already have account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
