import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { BlogPost, ViewState } from './types';
import { generateBlogDraft } from './services/gemini';

// --- Helper Components defined here for simplicity in file structure ---

const BlogCard: React.FC<{ post: BlogPost; onClick: () => void }> = ({ post, onClick }) => (
  <div 
    onClick={onClick}
    className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100 flex flex-col h-full"
  >
    <div className="relative h-48 overflow-hidden">
      <img 
        src={post.imageUrl || `https://picsum.photos/seed/${post.id}/800/400`} 
        alt={post.title} 
        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary-700 uppercase tracking-wide">
        {post.category}
      </div>
    </div>
    <div className="p-6 flex-1 flex flex-col">
      <div className="flex items-center text-xs text-gray-500 mb-3 space-x-2">
        <span>{post.date}</span>
        <span>•</span>
        <span>{post.readTime} read</span>
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
        {post.title}
      </h3>
      <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
        {post.excerpt}
      </p>
      <div className="flex items-center mt-auto">
        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
          {post.author.charAt(0)}
        </div>
        <span className="ml-2 text-sm font-medium text-gray-900">{post.author}</span>
      </div>
    </div>
  </div>
);

const CreatePost = ({ onSave, onCancel }: { onSave: (post: BlogPost) => void; onCancel: () => void }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Technology');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAIWrite = async () => {
    if (!title) {
      alert("Please enter a title first!");
      return;
    }
    setIsGenerating(true);
    try {
      const draft = await generateBlogDraft(title);
      setContent(draft);
    } catch (e) {
      alert("AI Generation failed. Check your connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPost: BlogPost = {
      id: Date.now().toString(),
      title,
      content,
      excerpt: content.substring(0, 150) + "...",
      author: "You",
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      readTime: `${Math.ceil(content.split(' ').length / 200)} min`,
      category,
      imageUrl: `https://picsum.photos/seed/${Date.now()}/800/400`
    };
    onSave(newPost);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Create New Story</h2>
        <button 
          type="button" 
          onClick={handleAIWrite}
          disabled={isGenerating}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all ${isGenerating ? 'bg-purple-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-md hover:shadow-lg'}`}
        >
           {isGenerating ? (
             <>
               <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
               <span>Generating Magic...</span>
             </>
           ) : (
             <>
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               <span>AI Magic Write</span>
             </>
           )}
        </button>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
          <input 
            type="text" 
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none text-lg"
            placeholder="e.g., The Future of Artificial Intelligence"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
          >
            <option>Technology</option>
            <option>Lifestyle</option>
            <option>Travel</option>
            <option>Food</option>
            <option>Business</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Content (Markdown Supported)</label>
          <textarea 
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none font-mono text-sm leading-relaxed"
            placeholder="Start writing or use AI Magic Write to generate a draft..."
          />
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4">
          <button 
            type="button" 
            onClick={onCancel}
            className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="px-6 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 shadow-sm hover:shadow-md transition-all"
          >
            Publish Story
          </button>
        </div>
      </form>
    </div>
  );
};

const ReadPost = ({ post, onBack }: { post: BlogPost; onBack: () => void }) => (
  <article className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
    <div className="relative h-64 sm:h-80 md:h-96 w-full">
      <img 
        src={post.imageUrl} 
        alt={post.title} 
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6 sm:p-10">
        <span className="inline-block px-3 py-1 bg-primary-600 text-white text-xs font-bold rounded-full mb-3 w-max">
          {post.category}
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
          {post.title}
        </h1>
        <div className="flex items-center text-white/90 text-sm font-medium">
          <span>{post.author}</span>
          <span className="mx-2">•</span>
          <span>{post.date}</span>
          <span className="mx-2">•</span>
          <span>{post.readTime} read</span>
        </div>
      </div>
    </div>
    
    <div className="max-w-3xl mx-auto px-6 py-10 sm:px-8 sm:py-12">
      <button 
        onClick={onBack}
        className="mb-8 flex items-center text-primary-600 hover:text-primary-700 font-medium transition-colors"
      >
        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back to Home
      </button>
      
      <div className="prose prose-lg prose-indigo prose-img:rounded-xl text-gray-700 leading-loose font-serif whitespace-pre-line">
        {post.content}
      </div>
    </div>
  </article>
);

// --- Main App ---

const INITIAL_POSTS: BlogPost[] = [
  {
    id: '1',
    title: "The Rise of Generative AI",
    excerpt: "Exploring how LLMs like Gemini are transforming the way we work, create, and interact with technology.",
    content: "Generative AI is not just a buzzword; it's a fundamental shift in computing. From creating art to writing code, models like Gemini are pushing boundaries...\n\n### The Impact on Creativity\nCreativity is no longer limited by technical skill. With AI, anyone can visualize ideas.\n\n### Future Outlook\nAs models become more efficient, we will see them integrated into every device we own.",
    author: "Alex Morgan",
    date: "October 12, 2023",
    readTime: "5 min",
    category: "Technology",
    imageUrl: "https://picsum.photos/seed/ai/800/400"
  },
  {
    id: '2',
    title: "Minimalism in Web Design",
    excerpt: "Why less is more when it comes to user interface design and how to achieve it.",
    content: "Minimalism isn't about removing features; it's about removing distractions. In a world of information overload, clarity is king...",
    author: "Sarah Jen",
    date: "October 15, 2023",
    readTime: "4 min",
    category: "Design",
    imageUrl: "https://picsum.photos/seed/design/800/400"
  }
];

export default function App() {
  const [view, setView] = useState<ViewState>('HOME');
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  // Load posts from local storage on mount
  useEffect(() => {
    const savedPosts = localStorage.getItem('blog_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }
  }, []);

  // Save posts to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('blog_posts', JSON.stringify(posts));
  }, [posts]);

  const handlePostClick = (post: BlogPost) => {
    setActivePost(post);
    setView('READ');
    window.scrollTo(0, 0);
  };

  const handleSavePost = (newPost: BlogPost) => {
    setPosts([newPost, ...posts]);
    setView('HOME');
  };

  return (
    <Layout currentView={view} onChangeView={setView}>
      {view === 'HOME' && (
        <div className="space-y-8 animate-fade-in">
          <div className="text-center py-10 sm:py-16">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
              Insights & Stories
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-gray-500">
              Discover the latest thoughts on technology, design, and life.
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map(post => (
              <BlogCard key={post.id} post={post} onClick={() => handlePostClick(post)} />
            ))}
          </div>
        </div>
      )}

      {view === 'CREATE' && (
        <div className="max-w-3xl mx-auto animate-fade-in">
          <CreatePost 
            onSave={handleSavePost} 
            onCancel={() => setView('HOME')} 
          />
        </div>
      )}

      {view === 'READ' && activePost && (
        <div className="animate-fade-in">
          <ReadPost 
            post={activePost} 
            onBack={() => setView('HOME')} 
          />
        </div>
      )}
    </Layout>
  );
}