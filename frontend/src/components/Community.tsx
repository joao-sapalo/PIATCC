import React, { useState, useEffect } from 'react';
import { User, Comment } from '../types';

interface CommunityProps { user: User; }

interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface CommentWithExtras {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  likedByMe: boolean;
  replies: Reply[];
  showReplyInput: boolean;
}

const Community: React.FC<CommunityProps> = ({ user }) => {
  const [comments, setComments] = useState<CommentWithExtras[]>([
    { id:'1', author:'Maria Oliveira', avatar:'https://api.dicebear.com/7.x/initials/svg?seed=MO&backgroundColor=10b981', content:'Alguém tem boas referências sobre Machine Learning no varejo?', timestamp:'há 2 h', likes:12, likedByMe: false, replies:[], showReplyInput: false },
    { id:'2', author:'Dr. Silva', avatar:'https://api.dicebear.com/7.x/initials/svg?seed=DS&backgroundColor=3366ef', content:'Recomendo o livro de Ian Goodfellow sobre Deep Learning — o capítulo 5 é excelente para recomendações.', timestamp:'há 1 h', likes:8, likedByMe: false, replies:[], showReplyInput: false },
    { id:'3', author:'João Pereira', avatar:'https://api.dicebear.com/7.x/initials/svg?seed=JP&backgroundColor=f59e0b', content:'Estou com dificuldade na Metodologia do meu TCC em Direito. Alguma sugestão?', timestamp:'há 30 min', likes:3, likedByMe: false, replies:[], showReplyInput: false },
  ]);
  const [text, setText] = useState('');
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const updateTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const bgColor = isDark ? '#1e293b' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#1e293b';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? '#334155' : '#e2e8f0';
  const inputBg = isDark ? '#0f172a' : '#f8fafc';

  const post = () => {
    if (!text.trim()) return;
    const newComment: CommentWithExtras = {
      id: Date.now().toString(),
      author: user.name,
      avatar: user.avatar,
      content: text,
      timestamp: 'agora',
      likes: 0,
      likedByMe: false,
      replies: [],
      showReplyInput: false,
    };
    setComments([newComment, ...comments]);
    setText('');
  };

  const toggleLike = (id: string) => {
    setComments(prev => prev.map(c => {
      if (c.id === id) {
        const newLiked = !c.likedByMe;
        return { ...c, likedByMe: newLiked, likes: newLiked ? c.likes + 1 : c.likes - 1 };
      }
      return c;
    }));
  };

  const toggleReplyInput = (id: string) => {
    setComments(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, showReplyInput: !c.showReplyInput };
      }
      return c;
    }));
  };

  const addReply = (commentId: string, replyText: string) => {
    if (!replyText.trim()) return;
    const newReply: Reply = {
      id: Date.now().toString(),
      author: user.name,
      avatar: user.avatar,
      content: replyText,
      timestamp: 'agora',
    };
    setComments(prev => prev.map(c => {
      if (c.id === commentId) {
        return { ...c, replies: [...c.replies, newReply], showReplyInput: false };
      }
      return c;
    }));
  };

  const shareComment = (comment: CommentWithExtras) => {
    const sharedComment: CommentWithExtras = {
      ...comment,
      id: Date.now().toString(),
      author: user.name,
      avatar: user.avatar,
      timestamp: 'agora',
      likes: 0,
      likedByMe: false,
      replies: [],
      showReplyInput: false,
    };
    setComments([sharedComment, ...comments]);
  };

  return (
    <div style={{ paddingBottom: '100px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor }}>Discussões</h1>
        <p style={{ fontSize: '14px', color: textSecondary, marginTop: '4px' }}>Troque experiências com outros pesquisadores.</p>
      </div>

      <div style={{ backgroundColor: bgColor, borderRadius: '16px', border: `1px solid ${borderColor}`, padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
          <img src={user.avatar} style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} alt="" />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Inicie uma discussão ou peça ajuda..."
            rows={3}
            style={{ 
              flex: 1, 
              padding: '12px 16px', 
              borderRadius: '12px', 
              border: `1px solid ${borderColor}`, 
              fontSize: '14px', 
              outline: 'none',
              resize: 'vertical',
              minHeight: '80px',
              backgroundColor: inputBg,
              color: textColor,
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: '48px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {['image', 'attach_file', 'sentiment_satisfied'].map(ic => (
              <button key={ic} style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', color: textSecondary }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px' }}>{ic}</span>
              </button>
            ))}
          </div>
          <button
            onClick={post}
            disabled={!text.trim()}
            style={{
              padding: '8px 20px',
              borderRadius: '10px',
              backgroundColor: text.trim() ? '#3b82f6' : '#94a3b8',
              color: 'white',
              border: 'none',
              fontWeight: '600',
              fontSize: '14px',
              cursor: text.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Publicar
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {comments.map(c => (
          <div key={c.id} style={{ backgroundColor: bgColor, borderRadius: '16px', border: `1px solid ${borderColor}`, padding: '20px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <img src={c.avatar} style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} alt={c.author} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: textColor }}>{c.author}</span>
                  <span style={{ fontSize: '11px', color: textSecondary, flexShrink: 0 }}>{c.timestamp}</span>
                </div>
                <p style={{ fontSize: '14px', color: textSecondary, lineHeight: '1.5' }}>{c.content}</p>
                
                {c.replies.length > 0 && (
                  <div style={{ marginTop: '16px', paddingLeft: '16px', borderLeft: `2px solid ${borderColor}` }}>
                    {c.replies.map(reply => (
                      <div key={reply.id} style={{ marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <img src={reply.avatar} style={{ width: '24px', height: '24px', borderRadius: '6px', objectFit: 'cover' }} alt="" />
                          <span style={{ fontWeight: '600', fontSize: '12px', color: textColor }}>{reply.author}</span>
                          <span style={{ fontSize: '10px', color: textSecondary }}>{reply.timestamp}</span>
                        </div>
                        <p style={{ fontSize: '13px', color: textSecondary, paddingLeft: '32px' }}>{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {c.showReplyInput && (
                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      id={`reply-${c.id}`}
                      placeholder="Escreva uma resposta..."
                      style={{ 
                        flex: 1, 
                        padding: '10px 14px', 
                        borderRadius: '8px', 
                        border: `1px solid ${borderColor}`, 
                        fontSize: '13px', 
                        outline: 'none',
                        backgroundColor: inputBg,
                        color: textColor,
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const input = e.target as HTMLInputElement;
                          addReply(c.id, input.value);
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById(`reply-${c.id}`) as HTMLInputElement;
                        if (input) addReply(c.id, input.value);
                      }}
                      style={{ padding: '10px 16px', borderRadius: '8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Enviar
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '12px', paddingTop: '12px', borderTop: `1px solid ${borderColor}` }}>
                  <button
                    onClick={() => toggleLike(c.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: c.likedByMe ? '#ef4444' : textSecondary }}
                  >
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px', color: c.likedByMe ? '#ef4444' : 'inherit' }}>favorite</span>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>{c.likes}</span>
                  </button>
                  <button
                    onClick={() => toggleReplyInput(c.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: c.showReplyInput ? '#3b82f6' : textSecondary }}
                  >
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>chat_bubble</span>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>Responder</span>
                  </button>
                  <button
                    onClick={() => shareComment(c)}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: textSecondary }}
                  >
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>share</span>
                    <span style={{ fontSize: '12px', fontWeight: '600' }}>Partilhar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Community;