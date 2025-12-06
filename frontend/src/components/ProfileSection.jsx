import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

function ProfileSection() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const calculateProfileCompletion = () => {
    if (!user) return 0;
    const fields = ['username', 'email', 'role', 'industryType', 'domains', 'skills'];
    const completed = fields.filter(field => {
      const value = user[field];
      return value && (Array.isArray(value) ? value.length > 0 : true);
    }).length;
    return Math.round((completed / fields.length) * 100);
  };

  const completion = calculateProfileCompletion();

  return (
    <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{user?.username}</h2>
            <p className="text-gray-600 dark:text-gray-400">{user?.email}</p>
            <span className="inline-block mt-1 px-3 py-1 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs rounded-full">
              {(() => {
                // Prefer showing the specific sub-role if available
                const subRoleMap = {
                  industry_expert: 'Industry Expert',
                  student: 'Student',
                  freelancer: 'Freelancer',
                  startup: 'Startup',
                  organisation: 'Organisation'
                };
                if (user?.subRole) return subRoleMap[user.subRole] || user.subRole;
                // fallback to generic main role label
                return user?.role === 'expert' ? 'Expert' : user?.role === 'startup' ? 'Startup' : 'VC';
              })()}
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-[10px] hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile Completion */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600 dark:text-gray-400">Profile Completion</span>
          <span className="font-semibold text-gray-800 dark:text-white">{completion}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] h-2 rounded-full transition-all duration-500"
            style={{ width: `${completion}%` }}
          ></div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Industry</label>
          <p className="text-gray-600 dark:text-gray-400">{user?.industryType || user?.industryRelated || 'Not specified'}</p>
        </div>
        
        {user?.domains && user.domains.length > 0 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Domains</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.domains.map((domain, idx) => (
                <span key={idx} className="px-2 py-1 bg-[#6366F1] text-white text-xs rounded-full">
                  {domain}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {user?.skills && user.skills.length > 0 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Skills</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.skills.map((skill, idx) => (
                <span key={idx} className="px-2 py-1 bg-[#F59E0B] text-white text-xs rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {user?.tools && user.tools.length > 0 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Tools</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.tools.map((tool, idx) => (
                <span key={idx} className="px-2 py-1 bg-[#3B82F6] text-white text-xs rounded-full">
                  {tool}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {user?.expertiseLevel && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Experience Level</label>
            <p className="text-gray-600 dark:text-gray-400">{user.expertiseLevel}</p>
          </div>
        )}
        
        {user?.companySize && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Company Size</label>
            <p className="text-gray-600 dark:text-gray-400">{user.companySize} employees</p>
          </div>
        )}
        
        {user?.investmentExperience && (
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Investment Experience</label>
            <p className="text-gray-600 dark:text-gray-400">{user.investmentExperience} years</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
        <button className="px-4 py-2 text-sm bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-[10px] hover:scale-105 transition-transform">
          Update Password
        </button>
        <button className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-[10px] hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
          View Notifications
        </button>
      </div>
    </div>
  );
}

export default ProfileSection;
