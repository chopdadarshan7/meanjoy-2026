import React, { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../../utils/api';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.adminGetUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUnblock = async (userId, currentStatus) => {
    try {
      if (currentStatus) {
        await api.adminBlockUser(userId);
        toast.success('User blocked');
      } else {
        await api.adminUnblockUser(userId);
        toast.success('User unblocked');
      }
      loadUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      await api.adminDeleteUser(userId);
      toast.success('User deleted');
      loadUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div data-testid="admin-users">
      <h2 className="font-nunito font-bold text-2xl text-slate-800 mb-6">Users Management</h2>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-600">Loading users...</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Phone</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Joined</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(user => (
                  <tr key={user.id} data-testid={`user-row-${user.id}`} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">{user.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-600">{user.email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-600">{user.phone || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {format(new Date(user.created_at), 'PPP p')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {user.is_active ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          data-testid={`toggle-user-${user.id}`}
                          size="sm"
                          variant={user.is_active ? 'outline' : 'default'}
                          onClick={() => handleBlockUnblock(user.id, user.is_active)}
                          className={`rounded-full ${
                            user.is_active
                              ? 'text-red-600 hover:bg-red-50'
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                        >
                          {user.is_active ? 'Block' : 'Unblock'}
                        </Button>
                        <Button
                          data-testid={`delete-user-${user.id}`}
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteUser(user.id)}
                          className="rounded-full"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}