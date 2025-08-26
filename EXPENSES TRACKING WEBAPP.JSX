import React, { useState, useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Send, TrendingUp, DollarSign, Brain, Heart, MessageSquare, Plus, Calendar, Filter, Zap } from 'lucide-react';

const ExpenseTracker = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [insights, setInsights] = useState({});
  const chatEndRef = useRef(null);

  // Mock data
  const categories = [
    { name: 'Food', icon: '🍕', budget: 5000, color: '#ff6b6b' },
    { name: 'Travel', icon: '🚗', budget: 3000, color: '#4ecdc4' },
    { name: 'Shopping', icon: '🛒', budget: 2000, color: '#45b7d1' },
    { name: 'Entertainment', icon: '🎬', budget: 1500, color: '#96ceb4' },
    { name: 'Healthcare', icon: '🏥', budget: 2000, color: '#feca57' },
    { name: 'Utilities', icon: '⚡', budget: 1000, color: '#ff9ff3' }
  ];

  const moodEmojis = {
    happy: '😊',
    excited: '🤩',
    stressed: '😰',
    neutral: '😐',
    regret: '😔',
    satisfied: '😌'
  };

  // Initialize with demo data
  useEffect(() => {
    const demoExpenses = [
      { id: 1, amount: 500, category: 'Food', description: 'Pizza dinner with friends', mood: 'happy', context: 'celebrating weekend', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), source: 'chat' },
      { id: 2, amount: 240, category: 'Travel', description: 'Uber to office', mood: 'neutral', context: 'daily commute', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), source: 'sms' },
      { id: 3, amount: 1200, category: 'Shopping', description: 'New headphones', mood: 'excited', context: 'treating myself', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), source: 'manual' },
      { id: 4, amount: 350, category: 'Food', description: 'Stress eating after exams', mood: 'stressed', context: 'post-exam relief', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18), source: 'chat' },
      { id: 5, amount: 180, category: 'Entertainment', description: 'Movie tickets', mood: 'happy', context: 'date night', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), source: 'manual' }
    ];
    
    setExpenses(demoExpenses);
    
    const demoMessages = [
      { type: 'bot', content: 'Hi! I\'m your expense tracker. You can tell me about your spending naturally!', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3) },
      { type: 'user', content: 'I spent ₹500 on pizza last night', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) },
      { type: 'bot', content: '✅ Added: ₹500 for Food (Pizza dinner) \n😊 Mood detected: Happy \n📊 You\'ve spent ₹850 on Food this month', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) }
    ];
    
    setMessages(demoMessages);
    calculateInsights(demoExpenses);
  }, []);

  const calculateInsights = (expenseData) => {
    const categoryTotals = categories.map(cat => ({
      name: cat.name,
      value: expenseData.filter(e => e.category === cat.name).reduce((sum, e) => sum + e.amount, 0),
      color: cat.color,
      icon: cat.icon,
      budget: cat.budget
    }));

    const moodSpending = Object.keys(moodEmojis).map(mood => ({
      mood,
      amount: expenseData.filter(e => e.mood === mood).reduce((sum, e) => sum + e.amount, 0),
      count: expenseData.filter(e => e.mood === mood).length
    })).filter(m => m.amount > 0);

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayExpenses = expenseData.filter(e => 
        new Date(e.timestamp).toDateString() === date.toDateString()
      );
      weeklyData.push({
        day: date.toLocaleDateString('en', { weekday: 'short' }),
        amount: dayExpenses.reduce((sum, e) => sum + e.amount, 0)
      });
    }

    setInsights({ categoryTotals, moodSpending, weeklyData });
  };

  const parseExpenseMessage = (message) => {
    // Simple NLP parsing for demo
    const amountMatch = message.match(/(?:₹|rs\.?|rupees?)\s*(\d+(?:\.\d{2})?)/i) || message.match(/(\d+(?:\.\d{2})?)\s*(?:₹|rs\.?|rupees?)/i);
    if (!amountMatch) return null;

    const amount = parseFloat(amountMatch[1]);
    let category = 'Shopping'; // default
    let mood = 'neutral';
    let context = '';

    // Category detection
    const categoryKeywords = {
      'Food': ['food', 'dinner', 'lunch', 'pizza', 'restaurant', 'swiggy', 'zomato', 'eat'],
      'Travel': ['uber', 'ola', 'taxi', 'travel', 'bus', 'train', 'metro'],
      'Shopping': ['buy', 'bought', 'purchase', 'shop', 'amazon', 'flipkart'],
      'Entertainment': ['movie', 'cinema', 'game', 'concert', 'entertainment'],
      'Healthcare': ['doctor', 'medicine', 'hospital', 'health'],
      'Utilities': ['electricity', 'water', 'internet', 'phone', 'utility']
    };

    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => message.toLowerCase().includes(keyword))) {
        category = cat;
        break;
      }
    }

    // Mood detection
    const moodKeywords = {
      'happy': ['celebrating', 'party', 'fun', 'enjoying', 'love'],
      'stressed': ['stress', 'tired', 'exam', 'work', 'pressure'],
      'excited': ['excited', 'amazing', 'awesome', 'treat', 'reward'],
      'regret': ['regret', 'mistake', 'shouldn\'t', 'waste', 'impulse']
    };

    for (const [moodType, keywords] of Object.entries(moodKeywords)) {
      if (keywords.some(keyword => message.toLowerCase().includes(keyword))) {
        mood = moodType;
        break;
      }
    }

    // Extract description
    const description = message.replace(/₹\s*\d+(?:\.\d{2})?/gi, '').replace(/\d+\s*₹?/gi, '').trim();

    return { amount, category, mood, description, context };
  };

  const generateCoachingAdvice = (expense, totalSpending) => {
    const categoryBudget = categories.find(c => c.name === expense.category)?.budget || 2000;
    const categorySpending = expenses.filter(e => e.category === expense.category).reduce((sum, e) => sum + e.amount, 0) + expense.amount;
    
    if (categorySpending > categoryBudget) {
      return `💡 You've exceeded your ${expense.category} budget by ₹${categorySpending - categoryBudget}. Consider reducing ${expense.category.toLowerCase()} expenses this month.`;
    }
    
    if (expense.mood === 'stressed' && expense.category === 'Food') {
      return `🧘 I notice you're stress-eating. Try cooking at home or taking a walk instead. It could save you ₹200-500 monthly.`;
    }
    
    if (expense.mood === 'regret') {
      return `⏰ Impulse purchases happen! Next time, try the 24-hour rule - wait a day before buying non-essentials.`;
    }
    
    return null;
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    const userMessage = { type: 'user', content: chatInput, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);

    // Parse expense
    const parsedExpense = parseExpenseMessage(chatInput);
    
    let botResponse = '';
    
    if (parsedExpense) {
      const newExpense = {
        id: expenses.length + 1,
        ...parsedExpense,
        timestamp: new Date(),
        source: 'chat'
      };
      
      const updatedExpenses = [...expenses, newExpense];
      setExpenses(updatedExpenses);
      calculateInsights(updatedExpenses);
      
      const categoryTotal = updatedExpenses.filter(e => e.category === newExpense.category).reduce((sum, e) => sum + e.amount, 0);
      
      botResponse = `✅ Added: ₹${newExpense.amount} for ${newExpense.category}`;
      if (newExpense.description) botResponse += ` (${newExpense.description})`;
      botResponse += `\n${moodEmojis[newExpense.mood]} Mood detected: ${newExpense.mood.charAt(0).toUpperCase() + newExpense.mood.slice(1)}`;
      botResponse += `\n📊 Total ${newExpense.category} spending: ₹${categoryTotal}`;
      
      const advice = generateCoachingAdvice(newExpense, categoryTotal);
      if (advice) botResponse += `\n\n${advice}`;
    } else if (chatInput.toLowerCase().includes('top') && chatInput.toLowerCase().includes('categories')) {
      const topCategories = insights.categoryTotals?.sort((a, b) => b.value - a.value).slice(0, 3) || [];
      botResponse = '📊 Your top 3 spending categories this month:\n';
      topCategories.forEach((cat, i) => {
        botResponse += `${i + 1}. ${cat.icon} ${cat.name}: ₹${cat.value}\n`;
      });
    } else if (chatInput.toLowerCase().includes('travel') && chatInput.toLowerCase().includes('spend')) {
      const travelTotal = insights.categoryTotals?.find(c => c.name === 'Travel')?.value || 0;
      botResponse = `🚗 You've spent ₹${travelTotal} on travel this month. That's ${travelTotal > 2000 ? 'above' : 'within'} your ₹3000 budget!`;
    } else {
      botResponse = `I can help you track expenses! Try saying something like "I spent ₹500 on dinner" or ask "What are my top 3 categories?"`;
    }

    const botMessage = { type: 'bot', content: botResponse, timestamp: new Date() };
    setTimeout(() => {
      setMessages(prev => [...prev, botMessage]);
    }, 500);

    setChatInput('');
  };

  const simulateAutoExpense = () => {
    const autoExpenses = [
      { amount: 240, category: 'Travel', description: 'Uber ride - auto detected', mood: 'neutral', context: 'commute' },
      { amount: 350, category: 'Food', description: 'Swiggy order - auto detected', mood: 'happy', context: 'lazy evening' },
      { amount: 150, category: 'Utilities', description: 'Mobile recharge - auto detected', mood: 'neutral', context: 'monthly bill' }
    ];
    
    const randomExpense = autoExpenses[Math.floor(Math.random() * autoExpenses.length)];
    const newExpense = {
      id: expenses.length + 1,
      ...randomExpense,
      timestamp: new Date(),
      source: 'sms'
    };
    
    const updatedExpenses = [...expenses, newExpense];
    setExpenses(updatedExpenses);
    calculateInsights(updatedExpenses);
    
    const botMessage = {
      type: 'bot',
      content: `🔔 Auto-detected expense from SMS:\n✅ ₹${newExpense.amount} - ${newExpense.category}\n📱 Source: ${newExpense.description}`,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, botMessage]);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const thisMonthSpent = expenses.filter(e => new Date(e.timestamp).getMonth() === new Date().getMonth()).reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b-4 border-gradient-to-r from-indigo-500 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-xl">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  SmartExpense AI
                </h1>
                <p className="text-gray-600">Intelligent expense tracking with emotional insights</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <p className="text-sm text-gray-500">Total Spent</p>
                <p className="text-2xl font-bold text-indigo-600">₹{totalSpent.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">This Month</p>
                <p className="text-2xl font-bold text-purple-600">₹{thisMonthSpent.toLocaleString()}</p>
              </div>
              <button
                onClick={simulateAutoExpense}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-200"
              >
                <Zap className="h-4 w-4" />
                <span>Simulate Auto SMS</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            {[
              { id: 'chat', label: 'Chat Tracker', icon: MessageSquare },
              { id: 'dashboard', label: 'Analytics', icon: TrendingUp },
              { id: 'insights', label: 'Emotional Insights', icon: Heart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chat Interface */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                    <MessageSquare className="mr-2 text-indigo-500" />
                    Expense Chat
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">Tell me about your expenses naturally!</p>
                </div>
                
                <div className="h-96 overflow-y-auto p-6 space-y-4">
                  {messages.map((message, idx) => (
                    <div
                      key={idx}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                          message.type === 'user'
                            ? 'bg-indigo-500 text-white'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        <div className="whitespace-pre-line">{message.content}</div>
                        <div className={`text-xs mt-1 ${message.type === 'user' ? 'text-indigo-200' : 'text-gray-500'}`}>
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                
                <div className="p-6 border-t border-gray-100">
                  <div className="flex space-x-4">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Try: 'I spent ₹500 on dinner with friends feeling happy'"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl transition-colors duration-200"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    {[
                      "I spent ₹300 on lunch",
                      "Bought groceries for ₹800",
                      "What are my top categories?",
                      "Show travel spending"
                    ].map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => setChatInput(suggestion)}
                        className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors duration-200"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Expenses */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Expenses</h3>
                <div className="space-y-3">
                  {expenses.slice(-5).reverse().map((expense, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <span className="text-lg">{categories.find(c => c.name === expense.category)?.icon}</span>
                        <div>
                          <p className="font-medium text-gray-800">₹{expense.amount}</p>
                          <p className="text-sm text-gray-600">{expense.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg">{moodEmojis[expense.mood]}</span>
                        <p className="text-xs text-gray-500">{expense.source}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Auto-Tracking Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">SMS Integration</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Email Parsing</span>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Bank Integration</span>
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Demo Mode</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { title: 'Total Expenses', value: `₹${totalSpent.toLocaleString()}`, icon: DollarSign, color: 'bg-blue-500' },
                { title: 'This Month', value: `₹${thisMonthSpent.toLocaleString()}`, icon: Calendar, color: 'bg-green-500' },
                { title: 'Categories', value: insights.categoryTotals?.filter(c => c.value > 0).length || 0, icon: Filter, color: 'bg-purple-500' },
                { title: 'Avg/Day', value: `₹${Math.round(thisMonthSpent / new Date().getDate())}`, icon: TrendingUp, color: 'bg-orange-500' }
              ].map((card, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{card.title}</p>
                      <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
                    </div>
                    <div className={`${card.color} p-3 rounded-xl`}>
                      <card.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Category Breakdown */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Spending by Category</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={insights.categoryTotals?.filter(c => c.value > 0) || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label={(entry) => `${entry.name}: ₹${entry.value}`}
                    >
                      {(insights.categoryTotals || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Weekly Trend */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Weekly Spending Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={insights.weeklyData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Budget Overview */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Budget vs Actual</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {insights.categoryTotals?.map((category, idx) => {
                  const percentage = (category.value / category.budget) * 100;
                  return (
                    <div key={idx} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="flex items-center space-x-2">
                          <span className="text-xl">{category.icon}</span>
                          <span className="font-medium">{category.name}</span>
                        </span>
                        <span className={`text-sm font-medium ${percentage > 100 ? 'text-red-600' : percentage > 80 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Spent: ₹{category.value}</span>
                          <span>Budget: ₹{category.budget}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${
                              percentage > 100 ? 'bg-red-500' : percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-8">
            {/* Emotional Spending Analysis */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <Heart className="mr-2 text-pink-500" />
                Emotional Spending Patterns
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={insights.moodSpending || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mood" />
                      <YAxis />
                      <Tooltip formatter={(value) => `₹${value}`} />
                      <Bar dataKey="amount" fill="#ec4899" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  {insights.moodSpending?.map((mood, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{moodEmojis[mood.mood]}</span>
                        <div>
                          <p className="font-medium capitalize">{mood.mood}</p>
                          <p className="text-sm text-gray-600">{mood.count} transactions</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-lg">₹{mood.amount}</p>
                        <p className="text-sm text-gray-600">
                          ₹{Math.round(mood.amount / mood.count)}/avg
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Coaching Insights */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <Brain className="mr-2 text-indigo-500" />
                AI Financial Coach Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                  <h4 className="font-semibold text-indigo-800 mb-3">💡 Smart Observation</h4>
                  <p className="text-indigo-700 mb-4">
                    You spend 60% more on food when you're stressed. Your stress-eating sessions average ₹420 vs ₹260 for happy meals.
                  </p>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-indigo-600">
                      <strong>Tip:</strong> Try cooking at home during stressful periods. You could save ₹1,200+ monthly.
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                  <h4 className="font-semibold text-green-800 mb-3">🎯 Budget Alert</h4>
                  <p className="text-green-700 mb-4">
                    Great job! You're within budget for 5/6 categories. Only Shopping is 20% over budget this month.
                  </p>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-green-600">
                      <strong>Suggestion:</strong> Consider a "wishlist wait period" for non-essential purchases.
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6">
                  <h4 className="font-semibold text-orange-800 mb-3">📊 Pattern Recognition</h4>
                  <p className="text-orange-700 mb-4">
                    Your weekend spending is 3x higher than weekdays. Friday-Sunday accounts for 45% of weekly expenses.
                  </p>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-orange-600">
                      <strong>Insight:</strong> Plan weekend activities with a set budget to avoid overspending.
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                  <h4 className="font-semibold text-purple-800 mb-3">💰 Savings Opportunity</h4>
                  <p className="text-purple-700 mb-4">
                    Switching from Uber to Metro twice a week could save you ₹500 monthly based on your travel patterns.
                  </p>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-purple-600">
                      <strong>Action:</strong> Try public transport on non-urgent trips to boost savings.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mood-Category Matrix */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Mood vs Category Analysis</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold">Mood</th>
                      {categories.slice(0, 4).map(cat => (
                        <th key={cat.name} className="text-center py-3 px-4 font-semibold">
                          {cat.icon} {cat.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(moodEmojis).map(mood => {
                      const moodExpenses = expenses.filter(e => e.mood === mood);
                      return (
                        <tr key={mood} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 flex items-center space-x-2">
                            <span className="text-lg">{moodEmojis[mood]}</span>
                            <span className="capitalize font-medium">{mood}</span>
                          </td>
                          {categories.slice(0, 4).map(cat => {
                            const categoryMoodExpenses = moodExpenses.filter(e => e.category === cat.name);
                            const total = categoryMoodExpenses.reduce((sum, e) => sum + e.amount, 0);
                            return (
                              <td key={cat.name} className="py-3 px-4 text-center">
                                <div className="space-y-1">
                                  <div className="font-semibold">
                                    {total > 0 ? `₹${total}` : '-'}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {categoryMoodExpenses.length > 0 ? `${categoryMoodExpenses.length}x` : ''}
                                  </div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Behavioral Insights */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Behavioral Insights & Recommendations</h3>
              <div className="space-y-6">
                <div className="border-l-4 border-blue-400 bg-blue-50 p-4 rounded-r-xl">
                  <h4 className="font-semibold text-blue-800 mb-2">🧠 Emotional Spending Trigger</h4>
                  <p className="text-blue-700">
                    Your highest individual expense (₹1,200 on headphones) happened when you were "excited" and "treating yourself." 
                    Consider implementing a 24-hour cooling period for purchases above ₹1,000.
                  </p>
                </div>

                <div className="border-l-4 border-green-400 bg-green-50 p-4 rounded-r-xl">
                  <h4 className="font-semibold text-green-800 mb-2">✅ Positive Pattern</h4>
                  <p className="text-green-700">
                    Your "neutral" mood transactions are consistently reasonable (avg ₹210). You make better financial decisions 
                    when you're emotionally balanced.
                  </p>
                </div>

                <div className="border-l-4 border-orange-400 bg-orange-50 p-4 rounded-r-xl">
                  <h4 className="font-semibold text-orange-800 mb-2">⚠️ Watch Out</h4>
                  <p className="text-orange-700">
                    "Stressed" + "Food" = Higher spending. You spend 40% more on food during stressful periods. 
                    Try meal prepping or finding alternative stress relief methods.
                  </p>
                </div>

                <div className="border-l-4 border-purple-400 bg-purple-50 p-4 rounded-r-xl">
                  <h4 className="font-semibold text-purple-800 mb-2">🚀 Optimization Opportunity</h4>
                  <p className="text-purple-700">
                    Your auto-detected expenses (SMS/Email) are 15% lower on average than manual entries. 
                    The automation is helping you avoid impulse logging of small purchases that add up.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseTracker;