import React, {useEffect, useState, useRef} from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import io from 'socket.io-client';
import { getAuth } from '../utils/auth';

const socket = io(process.env.REACT_APP_SOCKET_URL, { autoConnect: false });

export default function Chat(){
  const { channelId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const oldestRef = useRef(null);
  const { user } = getAuth();
  const scrollRef = useRef();

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if (!token) return;
    socket.auth = { token };
    socket.connect();

    socket.emit('join-channel', channelId);

    socket.on('message:new', (msg) => {
      if (msg.channel === channelId || msg.channel === channelId.toString()) {
        setMessages(prev => [...prev, msg]);
        // scroll to bottom
        setTimeout(()=> scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      }
    });

    loadRecentMessages();

    return ()=> {
      socket.emit('leave-channel', channelId);
      socket.off('message:new');
      socket.disconnect();
    };
  }, [channelId]);

  const loadRecentMessages = async ()=>{
    try {
      const res = await API.get(`/messages?channelId=${channelId}&limit=30`);
      setMessages(res.data);
      if (res.data.length < 30) setHasMore(false);
      oldestRef.current = res.data[0]?.createdAt || null;
      setTimeout(()=> scrollRef.current?.scrollIntoView({ behavior: 'auto' }), 50);
    } catch(err){ console.error(err); }
  };

  const loadOlder = async ()=>{
    if(!oldestRef.current) return;
    try {
      const res = await API.get(`/messages?channelId=${channelId}&limit=20&before=${oldestRef.current}`);
      if (res.data.length === 0) { setHasMore(false); return; }
      setMessages(prev => [...res.data, ...prev]);
      oldestRef.current = res.data[0]?.createdAt || oldestRef.current;
    } catch(err){ console.error(err); }
  };

  const sendMessage = () => {
    if (!text.trim()) return;
    socket.emit('message:create', { channelId, text });
    setText('');
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>Channel</h3>
        <button onClick={loadOlder} disabled={!hasMore}>Load older</button>
      </div>
      <div className="messages">
        {messages.map(m => (
          <div key={m._id} className={`message ${m.sender._id === user.id ? 'me' : ''}`}>
            <div className="meta">{m.sender.name} • {new Date(m.createdAt).toLocaleString()}</div>
            <div className="text">{m.text}</div>
          </div>
        ))}
        <div ref={scrollRef}/>
      </div>
      <div className="composer">
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message..."/>
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
