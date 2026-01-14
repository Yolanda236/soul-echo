import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Sparkles, Heart, Loader2, MessageCircle, BarChart3, Edit3, Trash2 } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gtlfczlijadodvbpfupc.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0bGZjemxpamFkb2R2YnBmdXBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyMjIxNDcsImV4cCI6MjA4Mzc5ODE0N30.jOa0_Rjq3YuBWSnVRg5ZHqscBrbfFbzqZEFdN56N4KA';
const supabase = createClient(supabaseUrl, supabaseKey);

// --- 打字机效果组件 ---
const TypewriterEffect = ({ content }) => {
  const [displayedContent, setDisplayedContent] = React.useState('');
  
  React.useEffect(() => {
    setDisplayedContent(''); 
    let i = 0;
    const timer = setInterval(() => {
      if (i < content.length) {
        setDisplayedContent((prev) => content.substring(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [content]);

  return <span>{displayedContent}</span>;
};

const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好，我是 Soul Echo。在这里，你可以放下所有的疲惫，与我聊聊你的感受。' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  // --- 心情存储与刷新逻辑 ---
  // 修改状态定义，不再关联 localStorage
const [moodLogs, setMoodLogs] = useState([]);

// 登录后拉取该用户的心情记录
useEffect(() => {
  const fetchMoods = async () => {
    if (!user) {
      setMoodLogs([]);
      return;
    }
    const { data, error } = await supabase
      .from('mood_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(7); // 只取最近7条用于分析

    if (!error) setMoodLogs(data);
  };

  fetchMoods();
}, [user, activeTab]); // 当用户切换或进入心情页面时刷新
  const [selectedEmoji, setSelectedEmoji] = useState(null);
  const [journalText, setJournalText] = useState('');

  // --- 社区板块新增状态 ---
  const [posts, setPosts] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [commentingId, setCommentingId] = useState(null);
  const [commentInput, setCommentInput] = useState('');
  const [isSyncing, setIsSyncing] = useState(false); // 加载状态


const [authEmail, setAuthEmail] = useState('');
const [authPassword, setAuthPassword] = useState('');
const [isLoginMode, setIsLoginMode] = useState(true);

  const API_KEY = "sk-51fef858989c4bc38e704b4664d6b9a2"; 

  // 滚动偏移
  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [messages, isLoading, activeTab]);

 

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // 移植的心情保存与自动刷新逻辑
  const handleSaveMood = async () => {
    if (!selectedEmoji) return;
    if (!user) {
      alert("请先登录以保存你的心情档案。");
      setActiveTab('profile');
      return;
    }
    if (moodLogs.length >= 7) {
      const reset = window.confirm("本周 7 天心迹分析已完成。点击确定将开启新一轮的记录。");
      if (reset) {
        // 1. 执行数据库删除操作：删除该用户的所有心情记录
        const { error: deleteError } = await supabase
          .from('mood_logs')
          .delete()
          .eq('user_id', user.id);
  
        if (deleteError) {
          alert("重置记录失败: " + deleteError.message);
          return;
        }
        
        // 2. 清空本地状态，让 UI 立即变为空白
        setMoodLogs([]); 
        
        // 3. 提示用户可以开始新记录了（或者直接继续执行下面的保存代码）
        alert("旧记录已清空，请重新点击存入今日心情。");
        return; 
      } else {
        return; // 用户点取消，则不保存
      }
    }
    const weights = { '🌈': 90, '☀️': 75, '☁️': 55, '🌧️': 35, '⚡': 20 };
    // 插入数据库
  const { data, error } = await supabase
  .from('mood_logs')
  .insert([{
    user_id: user.id, // 关联当前登录用户
    emoji: selectedEmoji,
    weight: weights[selectedEmoji],
    journal_text: journalText // 对应数据库字段名
    
  }])
  .select();

if (!error) {
  setJournalText('');
  setSelectedEmoji(null);
  // 成功后重新拉取最新数据，确保 UI 同步
  fetchMoods(); 
} else {
  alert("保存失败: " + error.message);
}
};
    
    

const deleteLog = async (id) => {
  if (!window.confirm("确定要删除这条心情记录吗？")) return;

  const { error } = await supabase
    .from('mood_logs')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id); // 安全起见，验证用户ID

  if (!error) {
    // 过滤掉本地状态中的那一条，实现无刷新删除
    setMoodLogs(prev => prev.filter(log => log.id !== id));
  } else {
    alert("删除失败: " + error.message);
  }
};

const fetchMoods = async () => {
  if (!user) {
    setMoodLogs([]);
    return;
  }
  
  const { data, error } = await supabase
    .from('mood_logs')
    .select('*')
    .eq('user_id', user.id) // 只取当前用户的数据
    .order('created_at', { ascending: false })
    .limit(7); // 每次只展示最近7次心迹

  if (!error) {
    setMoodLogs(data);
  }
};

// 在 user 状态变化或切换到心情 Tab 时触发加载
useEffect(() => {
  fetchMoods();
}, [user, activeTab]);

  // --- 社区逻辑处理 ---
// --- 2. 核心函数：获取云端数据 ---
const fetchPosts = async () => {
  setIsSyncing(true);
  try {
    // 1. 获取帖子和评论
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select('*, comments(*)')
      .order('created_at', { ascending: false });

    if (postsError) throw postsError;

    // 2. 如果用户已登录，获取该用户的所有点赞记录
    let userLikes = [];
    if (user) {
      const { data: likesData } = await supabase
        .from('likes_record')
        .select('post_id')
        .eq('user_id', user.id);
      userLikes = likesData?.map(l => l.post_id) || [];
    }

    // 3. 将点赞状态合并到帖子数据中
    const postsWithLikeStatus = postsData.map(post => ({
      ...post,
      isLikedByUser: userLikes.includes(post.id) // 标记用户是否点过赞
    }));

    setPosts(postsWithLikeStatus);
  } catch (error) {
    console.error("数据拉取失败:", error.message);
  } finally {
    setIsSyncing(false);
  }
};

// 注意：当 user 状态变化时，也需要重新抓取数据以刷新红心状态
useEffect(() => {
  fetchPosts();
}, [user, activeTab]);

// 页面加载及切换到社区时刷新数据
useEffect(() => {
  if (activeTab === 'community') {
    fetchPosts();
  }
}, [activeTab]);

 // --- 修改：发布帖子 ---
const handleAddPost = async () => {
  if (!newPostText.trim() ) return; 
  if (!user) {
    alert("请先登录，让这份共鸣留下痕迹。");
    setActiveTab('profile');
    return;
  }
  // 提取邮箱前缀的前两个字符。例如 12345@qq.com 变成 "12**"
  const emailPrefix = user.email.split('@')[0];
  const shortAuthor = emailPrefix.substring(0, 2) + "**";
  
  const { error } = await supabase
    .from('posts')
    .insert([{ 
      text: newPostText, 
      author: shortAuthor,
      user_id: user.id 
    }]);

  if (!error) {
    setNewPostText('');
    setIsPosting(false);
    fetchPosts();
  }
};

// --- 4. 核心函数：点赞 (已修复) ---
// --- 修改：点赞 (加入权限检查) ---
const handleLike = async (postId) => {
  if (!user) {
    alert("请先登录，让这份共鸣留下痕迹。");
    setActiveTab('profile');
    return;
  }

  // 1. 检查当前用户是否已经点过赞
  const { data: existingLike, error: checkError } = await supabase
    .from('likes_record')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single();

  const post = posts.find(p => p.id === postId);
  if (!post) return;

  if (existingLike) {
    // --- 情况 A: 已经点过赞 -> 执行“取消点赞” ---
    
    // 从记录表中删除
    await supabase.from('likes_record').delete().eq('id', existingLike.id);
    
    // 更新 posts 表的数字 -1
    const newCount = Math.max(0, (post.likes || 0) - 1);
    await supabase.from('posts').update({ likes: newCount }).eq('id', postId);

    // 同步本地 UI
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, likes: newCount, isLikedByUser: false } : p
    ));

  } else {
    // --- 情况 B: 还没点过赞 -> 执行“点赞” ---
    
    // 插入记录表
    await supabase.from('likes_record').insert([{ post_id: postId, user_id: user.id }]);
    
    // 更新 posts 表的数字 +1
    const newCount = (post.likes || 0) + 1;
    await supabase.from('posts').update({ likes: newCount }).eq('id', postId);

    // 同步本地 UI
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, likes: newCount, isLikedByUser: true } : p
    ));
  }
};

// --- 5. 核心函数：发布评论 ---
const handleAddComment = async (postId) => {
  if (!commentInput.trim()) return;
  if (!user) {
    alert("请先登录，让这份共鸣留下痕迹。");
    setActiveTab('profile');
    return;
  }         //必须登录才能评论

  const emailPrefix = user.email.split('@')[0];
  const shortAuthor = emailPrefix.substring(0, 2) + "**";

  const { error } = await supabase
    .from('comments')
    .insert([{ 
      post_id: postId, 
      text: commentInput,
      author: shortAuthor,
      user_id: user.id // 关联用户
    }]);

  if (!error) {
    setCommentInput('');
    setCommentingId(null);
    fetchPosts();
  }
};

// --- 新增：身份验证函数 ---
const handleAuth = async () => {
  if (isLoginMode) {
    const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    if (error) alert("登录失败：" + error.message);
  } else {
    const { error } = await supabase.auth.signUp({ email: authEmail, password: authPassword });
    if (error) alert("注册失败：" + error.message);
    else alert("注册成功，请直接登录");
  }
};

const handleDeleteComment = async (commentId) => {
  // 弹窗确认，防止误操作
  if (!window.confirm("确定要删除这条评论吗？")) return;

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId);

  if (error) {
    alert("删除失败：" + error.message);
  } else {
    // 严谨起见，删除成功后重新拉取最新数据
    fetchPosts();
  }
};

const handleDeletePost = async (postId) => {
  // 增加确认步骤，防止误点
  if (!window.confirm("确定要撤回这条心迹吗？撤回后所有人的共鸣和评论都会消失。")) return;

  try {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);

    if (error) throw error;

    // 删除成功后，重新获取数据刷新列表
    await fetchPosts();
  } catch (error) {
    alert("删除失败：" + error.message);
  }
};

  const fetchAIResponse = async (userContent) => {
    setIsLoading(true);
    try {
      let professionalHint = "";
      if (userContent.includes("焦虑") || userContent.includes("不安")) {
        professionalHint = "[专业参考：建议采用正念认知疗法，引导用户关注当下感官，减少对未来不确定性的灾难化评估。]";
      } else if (userContent.includes("难过") || userContent.includes("伤心")) {
        professionalHint = "[专业参考：这是情绪宣泄的自然过程，建议使用‘空椅子技巧’或书写表达法来辅助。]";
      }

      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}` 
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { 
              role: "system", 
              content: `你是一位专业且温暖的心理咨询师Soul Echo。${professionalHint} 请不要机械回答，要像温柔的朋友一样结合心理学知识给出治愈的反馈。` 
            },
            ...messages.slice(-5),
            { role: "user", content: userContent }
          ],
          stream: false,
          temperature: 0.8 
        })
      });
  
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "请求失败");
  
      const aiMessage = data.choices[0].message.content;
      setMessages(prev => [...prev, { role: 'assistant', content: aiMessage }]);
  
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `（心跳漏了一拍：${error.message}，请检查网络或配置。）` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setInput('');
    await fetchAIResponse(userText);
  };

  return (
    <div className="fixed inset-0 flex flex-col font-serif animate-mesh overflow-hidden bg-slate-50">
      
      {/* 动态背景层 */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, 50, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-300/15 blur-[120px] rounded-full" />
        <motion.div animate={{ scale: [1, 1.3, 1], x: [0, -30, 0], y: [0, -40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }} className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-300/15 blur-[120px] rounded-full" />
        {React.useMemo(() => [...Array(80)].map((_, i) => {
          const size = Math.random() * 2 + 1;
          const color = `hsl(${Math.random() * 30 + 200}, 70%, 95%)`;
          return (
            <div key={`star-${i}`} style={{ position: 'absolute', top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, width: `${size}px`, height: `${size}px`, backgroundColor: color, borderRadius: '50%', boxShadow: `0 0 ${size * 2}px ${size / 2}px ${color}`, animation: `twinkle ${3 + Math.random() * 5}s infinite ease-in-out`, animationDelay: `${Math.random() * 6}s`, zIndex: 5, pointerEvents: 'none' }} />
          );
        }), [])}
      </div>

      <header className="relative z-10 flex justify-between items-center px-8 py-4 bg-white/30 backdrop-blur-md border-b border-white/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#81C784] rounded-xl flex items-center justify-center text-white shadow-lg"><Heart size={22} fill="currentColor" /></div>
          <h1 className="text-2xl font-art text-slate-800 tracking-wider">Soul Echo</h1>
        </div>
        <span className="text-xs text-slate-400 bg-white/80 px-3 py-1 rounded-full border border-slate-100 italic">
          {activeTab === 'chat' && "深呼吸，世界正温柔待你"}{activeTab === 'community' && "听见远方的回响"}{activeTab === 'mood' && "记录下你的每一个瞬间"}
        </span>
      </header>

      <main className="relative z-10 flex-1 overflow-hidden flex flex-col max-w-4xl w-full mx-auto">
        <AnimatePresence mode="wait">
          
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col overflow-hidden">
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pt-8 pb-56 space-y-8 no-scrollbar">
                {messages.map((msg, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (<div className="w-8 h-8 bg-[#81C784] rounded-full flex items-center justify-center text-white flex-shrink-0"><Sparkles size={16} /></div>)}
                    <div className={`px-4 py-3 rounded-2xl text-[16px] leading-relaxed max-w-[80%] ${msg.role === 'user' ? 'bg-[#81C784] text-white rounded-tr-none shadow-md' : 'bg-white/40 backdrop-blur-xl border border-white/40 text-slate-700 rounded-tl-none shadow-sm'}`}>
                      <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.role === 'assistant' ? (idx === messages.length - 1 ? <TypewriterEffect content={msg.content} /> : <span>{msg.content}</span>) : msg.content}</div>
                    </div>
                    {msg.role === 'user' && (<div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0"><User size={16} className="text-slate-600" /></div>)}
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 bg-[#81C784] rounded-full flex items-center justify-center text-white"><Sparkles size={16} /></div>
                    <div className="bg-white/80 rounded-2xl px-4 py-3"><Loader2 size={16} className="animate-spin text-[#81C784]" /></div>
                  </div>
                )}
              </div>
              <div className="absolute bottom-20 left-0 right-0 z-20 px-6 pb-4">
                <div className="max-w-2xl mx-auto">
                  <div className="flex items-center bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.08)] p-2 pl-6">
                    <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="把心事告诉 Soul Echo..." className="flex-1 bg-transparent border-none outline-none py-3 text-slate-700 text-lg placeholder:text-slate-400" />
                    <button onClick={handleSend} disabled={isLoading} className={`p-4 rounded-2xl transition-all ${input.trim() ? 'bg-[#81C784] text-white shadow-md' : 'bg-slate-200/50 text-slate-400'}`}><Send size={20} /></button>
                  </div>
                  <div className="text-center mt-3"><p className="text-[10px] text-slate-400/60 tracking-[0.2em] uppercase font-light">保持呼吸 · 与内心对话</p></div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 社区界面：已增加发布、点赞、评论功能 */}
          {activeTab === 'community' && (
            <motion.div key="comm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 p-6 overflow-y-auto no-scrollbar pb-32">
              <div className="space-y-6">
                <section className="glass-card p-6 bg-white/40 backdrop-blur-md rounded-2xl border border-white/40">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MessageCircle className="text-[#81C784]" /> 广场心迹</h3>
                    <button onClick={() => setIsPosting(!isPosting)} className="text-xs bg-[#81C784] text-white px-3 py-1.5 rounded-full flex items-center gap-1 hover:opacity-80 transition-all shadow-sm">
                      <Edit3 size={12}/> {isPosting ? "取消" : "投递"}
                    </button>
                  </div>
                  
                  {isPosting && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mb-6 space-y-3 overflow-hidden">
                      <textarea value={newPostText} onChange={(e) => setNewPostText(e.target.value)} placeholder="此时此刻，你的心声..." className="w-full h-24 p-4 bg-white/60 rounded-xl outline-none text-sm border border-[#81C784]/20 resize-none" />
                      <button onClick={handleAddPost} className="w-full py-2 bg-[#81C784] text-white rounded-lg text-sm font-bold shadow-md">发布到广场</button>
                    </motion.div>
                  )}

                  <div className="space-y-4">
                    {posts.map(post => (
                      <div key={post.id} className="p-4 bg-white/60 rounded-xl border border-white/40 shadow-sm space-y-3">
                        <p className="text-sm text-slate-700 leading-relaxed italic">“{post.text}”</p>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-400">来自：{post.author}</span>
                          {/* --- 新增：只有作者自己能看到删除按钮 --- */}
        {user && post.user_id === user.id && (
          <button 
            onClick={() => handleDeletePost(post.id)}
            className="text-slate-300 hover:text-red-400 transition-colors"
            title="删除心迹"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      <div className="flex gap-4">
                          <div className="flex gap-4">
                          <button 
  onClick={() => handleLike(post.id)} 
  className={`flex items-center gap-1 transition-colors ${post.isLikedByUser ? 'text-pink-500' : 'text-slate-400 hover:text-pink-400'}`}
>
  <Heart 
    size={14} 
    fill={post.isLikedByUser ? "currentColor" : "none"} // 点过赞就是实心
  />
  <span className="text-xs">{post.likes || 0}</span>
</button>
                            <button onClick={() => setCommentingId(commentingId === post.id ? null : post.id)} className="flex items-center gap-1 text-slate-400 hover:text-[#81C784] transition-colors">
                              <MessageCircle size={14}/>
                              <span className="text-xs">{post.comments.length}</span>
                            </button>
                          </div>
                        </div>

                        {/* 评论列表 */}
                        {post.comments.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 space-y-2">
                            {post.comments.map(c => (
  <div key={c.id} className="group text-[11px] text-slate-500 bg-slate-50/50 p-2 rounded-lg flex justify-between items-center">
    <div>
      <span className="font-bold text-[#81C784]">{c.author}:</span>
      {c.text}
    </div>

    {/* 只有评论的所有者才能看到删除按钮 */}
    {user && c.user_id === user.id && (
      <button 
        onClick={() => handleDeleteComment(c.id)}
        className="text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
        title="删除评论"
      >
        <Trash2 size={10} />
      </button>
    )}
  </div>
))}
                          </div>
                        )}

                        {/* 评论输入框 */}
                        {commentingId === post.id && (
                          <div className="flex gap-2 pt-2 animate-in fade-in slide-in-from-top-1">
                            <input value={commentInput} onChange={(e) => setCommentInput(e.target.value)} placeholder="温柔地回应..." className="flex-1 text-[11px] bg-white/80 border border-slate-100 rounded-lg px-3 py-1.5 outline-none focus:border-[#81C784]/50" />
                            <button onClick={() => handleAddComment(post.id)} className="bg-[#81C784] text-white p-1.5 rounded-lg"><Send size={12}/></button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {activeTab === 'mood' && (
            <motion.div key="mood" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="flex-1 p-6 overflow-y-auto no-scrollbar pb-32">
              <div className="glass-card p-8 text-center space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Hi, 今天心情如何？</h3>
                  <p className="text-xs text-slate-400 mt-2">点击图标并留下今日的心情日记</p>
                </div>
                
                <div className="flex justify-between max-w-xs mx-auto">
                  {['🌈', '☀️', '☁️', '🌧️', '⚡'].map(emoji => (
                    <button 
                      key={emoji} 
                      onClick={() => setSelectedEmoji(emoji)}
                      className={`text-3xl transition-transform duration-300 ${selectedEmoji === emoji ? 'scale-125 drop-shadow-md' : 'grayscale opacity-40 hover:opacity-100 hover:grayscale-0'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <textarea 
                    value={journalText}
                    onChange={(e) => setJournalText(e.target.value)}
                    placeholder="此刻你在想什么..."
                    className="w-full h-24 p-4 bg-white/40 backdrop-blur-sm border border-white/40 rounded-2xl outline-none text-slate-700 text-sm resize-none focus:border-[#81C784]/50 transition-colors"
                  />
                  <button 
                    onClick={handleSaveMood}
                    className={`w-full py-3 rounded-xl font-bold transition-all ${selectedEmoji ? 'bg-[#81C784] text-white shadow-lg' : 'bg-slate-200 text-slate-400'}`}
                  >
                    {moodLogs.length >= 7 ? "本周记录已满，点击开启新一轮" : "存入心情档案"}
                  </button>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-slate-700">心情趋势 ({moodLogs.slice(0, 7).length}/7)</span>
                    <BarChart3 size={16} className="text-slate-400" />
                  </div>
                  
                  <div className="h-40 w-full bg-slate-100/50 rounded-lg flex items-end justify-around p-4 gap-2">
                    {moodLogs.length > 0 ? (
                      ([...moodLogs].slice(0, 7).reverse().map((log, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                          <motion.div initial={{ height: 0 }} animate={{ height: `${log.weight}%` }} className="w-full bg-[#81C784]/40 rounded-t-sm" />
                          <span className="text-xs">{log.emoji}</span>
                        </div>
                      )))
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[10px] text-slate-300 italic">开启新一轮记录吧</div>
                    )}
                  </div>

                  <div className="mt-4 p-4 bg-white/40 rounded-xl text-left border border-white/40">
                    <p className="text-[11px] text-slate-500 leading-relaxed italic">
                      {moodLogs.length === 0 ? "记录一次心情，Soul Echo 会为你开始本周分析。" : 
                       moodLogs.length < 7 ? `已记录 ${moodLogs.length} 天。目前${moodLogs[0].weight > 50 ? '心态积极' : '稍显低落'}。` : 
                       `分析完毕：这周能量均值为 ${Math.round(moodLogs.slice(0, 7).reduce((a, b) => a + b.weight, 0) / 7)}%。${moodLogs[0].weight > 60 ? "状态不错，保持这种积极心态！" : "这周有些疲惫，试着早点休息。"}`}
                    </p>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 text-left">
                  <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2"><Edit3 size={14}/> 往日心迹回顾（仅保留最近7天）</h4>
                  <div className="space-y-3">
                    {moodLogs.length > 0 ? moodLogs.map(log => (
                      <div key={log.id} className="bg-white/50 p-3 rounded-xl border border-white/30 flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1">
                            <span>{log.emoji}</span><span>{new Date(log.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-600 line-clamp-2">{log.journal_text || "仅记录了心情..."}</p>
                        </div>
                        <button onClick={() => deleteLog(log.id)} className="text-slate-300 hover:text-red-400 transition-colors"><Trash2 size={14}/></button>
                      </div>
                    )) : <p className="text-[10px] text-slate-300 text-center">暂无历史记录</p>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- 个人中心 / 登录界面 --- */}
{activeTab === 'profile' && (
  <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex-1 p-6 flex items-center justify-center">
    {user ? (
      /* 已登录状态：显示个人信息 */
      <div className="glass-card p-8 w-full max-w-sm text-center space-y-6 bg-white/40 backdrop-blur-xl border border-white/40 rounded-3xl shadow-sm">
        <div className="w-20 h-20 bg-[#81C784] rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4 ring-white/50">
          {user.email[0].toUpperCase()}
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800">{user.email}</h3>
          <p className="text-xs text-slate-400 mt-2 italic">“每一颗星星，都有它回响的方式”</p>
        </div>
        <div className="pt-4">
          <button 
            onClick={async () => {
              await supabase.auth.signOut();
              setActiveTab('chat'); // 登出后跳回聊天页
            }} 
            className="w-full py-3 border border-red-100 text-red-400 rounded-2xl text-sm hover:bg-red-50 transition-all active:scale-95"
          >
            退出当前账号
          </button>
        </div>
      </div>
    ) : (
      /* 未登录状态：显示登录/注册表单 */
      <div className="glass-card p-8 w-full max-w-sm space-y-6 bg-white/60 backdrop-blur-xl border border-white/40 rounded-3xl shadow-xl">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-800">{isLoginMode ? '欢迎回来' : '开启心迹'}</h3>
          <p className="text-xs text-slate-400 mt-2">{isLoginMode ? '请进入你的精神角落' : '注册以同步你的心情与回响'}</p>
        </div>

        <div className="space-y-3">
          <input 
            type="email" 
            placeholder="邮箱" 
            value={authEmail} 
            onChange={e => setAuthEmail(e.target.value)} 
            className="w-full p-3 bg-white/80 border border-slate-100 rounded-xl outline-none focus:border-[#81C784]/50 transition-all text-sm" 
          />
          <input 
            type="password" 
            placeholder="密码" 
            value={authPassword} 
            onChange={e => setAuthPassword(e.target.value)} 
            className="w-full p-3 bg-white/80 border border-slate-100 rounded-xl outline-none focus:border-[#81C784]/50 transition-all text-sm" 
          />
          <button 
            onClick={handleAuth} 
            className="w-full py-3 bg-[#81C784] text-white rounded-xl font-bold shadow-lg shadow-[#81C784]/20 hover:opacity-90 active:scale-95 transition-all"
          >
            {isLoginMode ? '立即登录' : '创建账号'}
          </button>
        </div>

        <p 
          onClick={() => setIsLoginMode(!isLoginMode)} 
          className="text-center text-[11px] text-[#81C784] cursor-pointer hover:underline underline-offset-4"
        >
          {isLoginMode ? '没有账号？点击注册一个' : '已有账号？返回登录界面'}
        </p>
      </div>
    )}
  </motion.div>
)}

        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/40 backdrop-blur-2xl border-t border-white/20 px-6 py-4">
  <div className="max-w-md mx-auto flex justify-around items-center">
    <NavButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon={<Sparkles size={20} />} label="对话" />
    <NavButton active={activeTab === 'community'} onClick={() => setActiveTab('community')} icon={<Heart size={20} />} label="社区" />
    <NavButton active={activeTab === 'mood'} onClick={() => setActiveTab('mood')} icon={<BarChart3 size={20} />} label="心情" />
    
    {/* 新增的“我的”按钮 */}
    <NavButton 
      active={activeTab === 'profile'} 
      onClick={() => setActiveTab('profile')} 
      icon={<User size={20} />} 
      label={user ? "我的" : "登录"} 
    />
  </div>
</nav>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-[#81C784] scale-110' : 'text-slate-400 hover:text-slate-600'}`}>
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
    {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-[#81C784] rounded-full" />}
  </button>
);

export default App;