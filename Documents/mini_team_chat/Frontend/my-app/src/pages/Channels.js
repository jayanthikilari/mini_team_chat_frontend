import React, {useEffect, useState} from 'react';
import API from '../api';
import { getAuth, logout } from '../utils/auth';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';

const socket = io(process.env.REACT_APP_SOCKET_URL, { autoConnect: false });

export default function Channels(){
  const [channels, setChannels] = useState([]);
  const [name, setName] = useState('');
  const [online, setOnline] = useState([]);
  const nav = useNavigate();
  const { user } = getAuth();

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if (!token) return;
    socket.auth = { token };
    socket.connect();

    socket.on('connect_error', (err)=> {
      console.error('Socket error', err.message);
    });

    socket.on('presence:update', (list)=>{
      setOnline(list);
    });

    fetchChannels();

    return ()=> {
      socket.disconnect();
    };
  },[]);

  const fetchChannels = async ()=> {
    try {
      const res = await API.get('/channels');
      setChannels(res.data);
    } catch(err){ console.error(err); }
  };

  const createChannel = async (e)=>{
    e.preventDefault();
    try {
      const res = await API.post('/channels', { name });
      setChannels(prev=>[...prev, res.data]);
      setName('');
    } catch(err){ alert(err.response?.data?.msg || 'Error');}
  };

  const joinChannel = async (id)=>{
    try {
      await API.post(`/channels/${id}/join`);
      nav(`/chat/${id}`);
    } catch(err){ alert('Error joining');}
  };

  const handleLogout = ()=>{
    logout();
    nav('/login');
  };

  return (
    <div className="container">
      <aside className="sidebar">
        <h3>Channels</h3>
        <ul>
          {channels.map(ch => (
            <li key={ch._id}>
              <div>
                <strong>{ch.name}</strong>
                <small>({ch.members?.length || 0})</small>
              </div>
              <button onClick={()=>joinChannel(ch._id)}>Join</button>
            </li>
          ))}
        </ul>
        <form onSubmit={createChannel}>
          <input placeholder="New channel name" value={name} onChange={e=>setName(e.target.value)}/>
          <button>Create</button>
        </form>
        <div>
          <p>Logged in as {user?.name}</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="main">
        <h2>Welcome, {user?.name}</h2>
        <div>
          <h4>Online users</h4>
          <ul>
            {online.map(id => <li key={id}>{id}</li>)}
          </ul>
        </div>
      </main>
    </div>
  );
}
