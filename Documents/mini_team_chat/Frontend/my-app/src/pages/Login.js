import React, {useState} from 'react';
import API from '../api';
import { saveAuth } from '../utils/auth';
import { useNavigate, Link } from 'react-router-dom';

export default function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const nav = useNavigate();

  const handleSubmit = async (e)=>{
    e.preventDefault();
    try{
      const res = await API.post('/auth/login',{ email, password });
      saveAuth(res.data);
      nav('/');
    } catch(err){
      alert(err.response?.data?.msg || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-box">
        <h2>Login</h2>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)}/>
        <button>Login</button>
        <p>Don't have account? <Link to="/signup">Sign up</Link></p>
      </form>
    </div>
  );
}
