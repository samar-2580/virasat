// src/pages/Nominee.jsx
import { useState, useEffect } from 'react';
import { UserCheck, AlertCircle, FileText, CheckCircle } from 'lucide-react';
import { getNomineeData } from '../services/nomineeService';

export default function Nominee() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const result = await getNomineeData();
      setData(result);
      setIsLoading(false);
    };
    loadData();
  }, []);

  if (isLoading) return <div className="p-8">Loading handover info...</div>;

  return (
    <div className="p-8 bg-[#F5F7FA] min-h-[calc(100vh-4rem)] font-['Inter']">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <UserCheck size={28} className="text-[#4338CA]" />
        Nominee Control Panel
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Priority Tasks */}
        <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Priority Tasks</h2>
          <div className="space-y-3">
            {data.tasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  {/* Using AlertCircle for pending or CheckCircle for done */}
                  {task.status === 'Done' ? (
                    <CheckCircle className="text-green-500" size={20} />
                  ) : (
                    <AlertCircle className="text-amber-500" size={20} />
                  )}
                  <div>
                    <p className="font-medium text-sm text-gray-900">{task.title}</p>
                    <span className={`text-[10px] font-bold uppercase ${task.priority === 'High' ? 'text-red-600' : 'text-gray-500'}`}>
                      {task.priority} Priority
                    </span>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-medium ${task.status === 'Done' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {task.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Handover Guide */}
        <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Handover Guide</h2>
          <div className="space-y-3">
            {data.guide.map((item, idx) => (
              <a key={idx} href={item.link} className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-xl border border-transparent hover:border-gray-100 transition-all">
                <FileText className="text-[#4338CA]" size={20} />
                <span className="font-medium text-sm text-gray-700">{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}