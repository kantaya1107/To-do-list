import React, { useState, useEffect } from 'react';
import { Plus, Check, X, User, Clock, Filter, ChevronUp, ChevronDown, AlertCircle, Circle, Minus, StickyNote, Edit3, Save, XCircle } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  updatedBy: string;
  updatedAt: Date;
  createdAt: Date;
  order: number;
}

type FilterType = 'all' | 'pending' | 'completed';
type PriorityType = 'low' | 'medium' | 'high';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<PriorityType>('medium');
  const [userName, setUserName] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState<PriorityType>('medium');

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
        ...task,
        updatedAt: new Date(task.updatedAt),
        createdAt: new Date(task.createdAt),
        notes: task.notes || '',
        priority: task.priority || 'medium',
        order: task.order ?? 0
      }));
      setTasks(parsedTasks.sort((a: Task, b: Task) => a.order - b.order));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (newTask.trim() && userName.trim()) {
      const maxOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) : -1;
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.trim(),
        notes: newTaskNotes.trim(),
        completed: false,
        priority: newTaskPriority,
        updatedBy: userName.trim(),
        updatedAt: new Date(),
        createdAt: new Date(),
        order: maxOrder + 1
      };
      setTasks([...tasks, task].sort((a, b) => a.order - b.order));
      setNewTask('');
      setNewTaskNotes('');
      setNewTaskPriority('medium');
    }
  };

  const toggleTask = (id: string) => {
    if (!userName.trim()) {
      alert('Please enter your name before updating tasks');
      return;
    }
    
    setTasks(tasks.map(task => 
      task.id === id 
        ? { 
            ...task, 
            completed: !task.completed, 
            updatedBy: userName,
            updatedAt: new Date()
          }
        : task
    ));
  };

  const deleteTask = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(task => task.id !== id));
    }
  };

  const moveTask = (id: string, direction: 'up' | 'down') => {
    const taskIndex = tasks.findIndex(task => task.id === id);
    if (taskIndex === -1) return;

    const newTasks = [...tasks];
    const targetIndex = direction === 'up' ? taskIndex - 1 : taskIndex + 1;

    if (targetIndex < 0 || targetIndex >= newTasks.length) return;

    // Swap the tasks
    [newTasks[taskIndex], newTasks[targetIndex]] = [newTasks[targetIndex], newTasks[taskIndex]];
    
    // Update order values
    newTasks.forEach((task, index) => {
      task.order = index;
    });

    setTasks(newTasks);
  };

  const startEditing = (task: Task) => {
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditNotes(task.notes);
    setEditPriority(task.priority);
  };

  const saveEdit = () => {
    if (!userName.trim()) {
      alert('Please enter your name before updating tasks');
      return;
    }

    if (editingTask && editTitle.trim()) {
      setTasks(tasks.map(task => 
        task.id === editingTask 
          ? { 
              ...task, 
              title: editTitle.trim(),
              notes: editNotes.trim(),
              priority: editPriority,
              updatedBy: userName,
              updatedAt: new Date()
            }
          : task
      ));
      cancelEdit();
    }
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditTitle('');
    setEditNotes('');
    setEditPriority('medium');
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter(task => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPriorityIcon = (priority: PriorityType) => {
    switch (priority) {
      case 'high': return <AlertCircle className="w-4 h-4" />;
      case 'medium': return <Circle className="w-4 h-4" />;
      case 'low': return <Minus className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: PriorityType) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
    }
  };

  const getPriorityBorder = (priority: PriorityType) => {
    switch (priority) {
      case 'high': return 'border-l-red-400';
      case 'medium': return 'border-l-yellow-400';
      case 'low': return 'border-l-green-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Task Manager
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Filter className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">{pendingCount}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{completedCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Check className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* User Input & Task Creation */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg mb-8">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as PriorityType)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Title
              </label>
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && addTask()}
                placeholder="What needs to be done?"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes & Details (Optional)
              </label>
              <textarea
                value={newTaskNotes}
                onChange={(e) => setNewTaskNotes(e.target.value)}
                placeholder="Add any additional details, context, or notes..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
              />
            </div>
            
            <div className="flex justify-end">
              <button
                onClick={addTask}
                disabled={!newTask.trim() || !userName.trim()}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Task
              </button>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'pending', 'completed'] as FilterType[]).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                filter === filterType
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-white/70 text-gray-700 hover:bg-white/90'
              }`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              {filterType === 'pending' && pendingCount > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-600 rounded-full text-xs">
                  {pendingCount}
                </span>
              )}
              {filterType === 'completed' && completedCount > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-xs">
                  {completedCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg">
                {filter === 'completed' ? 'No completed tasks yet' : 
                 filter === 'pending' ? 'No pending tasks' : 
                 'No tasks yet. Add one above!'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task, index) => (
              <div
                key={task.id}
                className={`bg-white/70 backdrop-blur-sm rounded-xl p-6 border-l-4 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 ${
                  task.completed ? 'opacity-75' : ''
                } ${getPriorityBorder(task.priority)}`}
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animation: 'fadeInUp 0.5s ease-out forwards'
                }}
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      task.completed
                        ? 'bg-green-500 border-green-500 text-white hover:bg-green-600'
                        : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
                    }`}
                  >
                    {task.completed && <Check className="w-4 h-4" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    {editingTask === task.id ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Task title"
                        />
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          rows={2}
                          placeholder="Notes and details"
                        />
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value as PriorityType)}
                          className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={saveEdit}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-1"
                          >
                            <Save className="w-4 h-4" />
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-1"
                          >
                            <XCircle className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between mb-2">
                          <h3 className={`text-lg font-medium transition-all duration-200 ${
                            task.completed 
                              ? 'text-gray-500 line-through' 
                              : 'text-gray-900'
                          }`}>
                            {task.title}
                          </h3>
                          
                          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                            {getPriorityIcon(task.priority)}
                            <span className="capitalize">{task.priority}</span>
                          </div>
                        </div>
                        
                        {task.notes && (
                          <div className="mb-3 p-3 bg-gray-50/70 rounded-lg border border-gray-100">
                            <div className="flex items-start gap-2">
                              <StickyNote className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                              <p className={`text-sm leading-relaxed ${
                                task.completed ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {task.notes}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>Updated by {task.updatedBy}</span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatDate(task.updatedAt)}</span>
                          </div>
                          
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            task.completed 
                              ? 'bg-green-100 text-green-700'
                              : 'bg-orange-100 text-orange-700'
                          }`}>
                            {task.completed ? 'Completed' : 'Pending'}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {editingTask !== task.id && (
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => moveTask(task.id, 'up')}
                        disabled={index === 0}
                        className="w-8 h-8 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-all duration-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move up"
                      >
                        <ChevronUp className="w-5 h-5" />
                      </button>
                      
                      <button
                        onClick={() => moveTask(task.id, 'down')}
                        disabled={index === filteredTasks.length - 1}
                        className="w-8 h-8 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-all duration-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move down"
                      >
                        <ChevronDown className="w-5 h-5" />
                      </button>
                      
                      <button
                        onClick={() => startEditing(task)}
                        className="w-8 h-8 rounded-lg text-gray-400 hover:text-green-500 hover:bg-green-50 transition-all duration-200 flex items-center justify-center"
                        title="Edit task"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="w-8 h-8 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200 flex items-center justify-center"
                        title="Delete task"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;