// frontend/src/components/Login.jsx
import { GoogleLogin } from '@react-oauth/google';
import { useState, useEffect } from 'react';

const motivationalQuotes = [
  {
    text: "The beautiful thing about learning is that no one can take it away from you.",
    author: "B.B. King"
  },
  {
    text: "Education is the most powerful weapon which you can use to change the world.",
    author: "Nelson Mandela"
  },
  {
    text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.",
    author: "Brian Herbert"
  },
  {
    text: "Learning is not attained by chance, it must be sought for with ardor and attended to with diligence.",
    author: "Abigail Adams"
  }
];

function Login({ onSuccess }) {
  const [currentQuote, setCurrentQuote] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % motivationalQuotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Main Card */}
      <div className="w-full h-full bg-white/10 backdrop-blur-xl shadow-2xl border-0 overflow-hidden relative z-10">
        <div className="flex flex-col md:flex-row h-full">
          
          {/* Left Panel - Gradient Hero */}
          <div className="md:w-1/2 bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600 p-6 md:p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 via-transparent to-blue-500/30"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full -ml-48 -mb-48"></div>
            
            <div className="relative z-10">
              <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-xs font-medium mb-4 border border-white/30">
                A SMART WAY TO LEARN
              </div>
            </div>

            <div className="relative z-10 mb-4">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                Transform
                <br />
                Your Study
                <br />
                Sessions
              </h1>
              <div className="h-16 overflow-hidden">
                <div 
                  className="transition-all duration-1000 ease-in-out"
                  style={{ transform: `translateY(-${currentQuote * 64}px)` }}
                >
                  {motivationalQuotes.map((quote, idx) => (
                    <div key={idx} className="h-16 flex flex-col justify-center">
                      <p className="text-white/90 text-sm leading-relaxed mb-1">"{quote.text}"</p>
                      <p className="text-white/70 text-xs">— {quote.author}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pagination Dots */}
            <div className="relative z-10 flex gap-2">
              {motivationalQuotes.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentQuote(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentQuote ? 'w-8 bg-white' : 'w-2 bg-white/40'
                  }`}
                  aria-label={`Go to quote ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className="md:w-1/2 bg-white dark:bg-gray-900 p-6 md:p-8 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              
              {/* Logo/Brand */}
              <div className="flex items-center justify-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-xl">📚</span>
                </div>
                <span className="ml-2 text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  AINotes
                </span>
              </div>

              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 text-center">
                Welcome Back
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-center mb-6">
                Sign in to generate your AI-powered study notes
              </p>

              {/* Email Input (Placeholder for future implementation) */}
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-gray-900 dark:text-white placeholder-gray-400"
                  disabled
                />
              </div>

              {/* Password Input (Placeholder for future implementation) */}
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-gray-900 dark:text-white placeholder-gray-400"
                  disabled
                />
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between mb-4">
                <label className="flex items-center cursor-not-allowed opacity-50">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    disabled
                  />
                  <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Remember me</span>
                </label>
                <a href="#" className="text-sm text-purple-600 hover:text-purple-700 font-medium opacity-50 cursor-not-allowed">
                  Forgot Password?
                </a>
              </div>

              {/* Sign In Button (Placeholder) */}
              <button
                disabled
                className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-2 rounded-lg font-semibold mb-3 opacity-50 cursor-not-allowed transition-all text-sm"
              >
                Sign In
              </button>

              {/* Divider */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white dark:bg-gray-900 text-gray-500">Or continue with</span>
                </div>
              </div>

              {/* Google Sign In */}
              <div className="flex justify-center">
                <GoogleLogin 
                  onSuccess={onSuccess} 
                  onError={() => console.log('Login Failed')}
                  theme="outline"
                  size="large"
                  width="100%"
                />
              </div>

              {/* Sign Up Link (Placeholder) */}
              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
                Don't have an account?{' '}
                <a href="#" className="text-purple-600 hover:text-purple-700 font-semibold opacity-50 cursor-not-allowed">
                  Sign Up
                </a>
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}

export default Login;
