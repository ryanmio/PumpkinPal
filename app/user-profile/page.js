'use client'
// app/user-profile/page.js
import React, { useEffect, useState, useContext } from 'react';
import Link from 'next/link';
import { UserContext } from '../../contexts/UserContext';
import { profileLink } from './profileLink';
import { auth, db } from '../../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { signOut, reauthenticateWithCredential, EmailAuthProvider, updatePassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { GA_ACTIONS, trackUserEvent, trackError } from '../../app/utilities/error-analytics';

function UserProfile() {
  const { user, loading } = useContext(UserContext);
  if (loading) return <div role="status">Loading...</div>;
  if (!user) return <Link href="/login">Sign in to manage your profile</Link>;
  return <AccountSettings key={user.uid} uid={user.uid} />;
}

function AccountSettings({ uid }) {
  const [publicUrl, setPublicUrl] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const safeUrl = profileLink(publicUrl);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [preferredUnit, setPreferredUnit] = useState('in');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const router = useRouter();

  const confirmDeleteAccount = async () => {
    try {
      if (auth.currentUser?.uid === uid) {
        const userRef = doc(db, 'Users', uid);
        await updateDoc(userRef, { accountDeletionRequested: true });
        await signOut(auth);
        trackUserEvent(GA_ACTIONS.DELETE_ACCOUNT, 'UserProfile.confirmDeleteAccount');
      } else {
        toast.error("User not logged in");
      }
    } catch (error) {
      toast.error("Could not save your changes. Please try again.");
      trackError(error, 'UserProfile.confirmDeleteAccount');
    }
  };

  useEffect(() => {
    let current = true;
    getDoc(doc(db, 'Users', uid)).then(snapshot => {
      if (!current) return;
      const preferences = snapshot.data();
      setPreferredUnit(preferences?.preferredUnit || 'in');
      setPublicUrl(profileLink(preferences?.bigPumpkinsUrl));
    }).catch(() => {
      if (current) setLoadFailed(true);
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [uid]);

  const updatePreferences = async (e) => {
    e.preventDefault();
    if (publicUrl.trim() && !safeUrl) {
      toast.error('Enter a public HTTPS link on bigpumpkins.com or leave it blank.');
      return;
    }
    try {
      if (auth.currentUser?.uid === uid) {
        const userRef = doc(db, 'Users', uid);
        await updateDoc(userRef, { preferredUnit, bigPumpkinsUrl: safeUrl });
        setPublicUrl(safeUrl);
        toast.success("Preferences updated successfully");
        trackUserEvent(GA_ACTIONS.UPDATE_PREFERENCES, 'UserProfile.updatePreferences');
      } else {
        toast.error("User not logged in");
      }
    } catch (error) {
      toast.error("Could not save your changes. Please try again.");
      trackError(error, 'UserProfile.updatePreferences');
    }
  };

  const handleChangePassword = async (e) => {
  e.preventDefault();
  if (password !== confirmPassword) {
    toast.error("Passwords do not match");
    return;
  }
  const user = auth.currentUser;
  if (user?.uid !== uid || !user.email) {
    toast.error('Sign in again to change your password.');
    return;
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  try {
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, password);
    toast.success("Password updated successfully");
    setPassword('');
    setConfirmPassword('');
  } catch (error) {
    toast.error("Could not change your password. Check your current password and try again.");
  }
};

  if (loading) {
    return <div>Loading...</div>;
  }

const exportAllData = async () => {
  if (auth.currentUser?.uid !== uid) {
    toast.error('Sign in again before exporting.');
    return;
  }
  const idToken = await auth.currentUser.getIdToken().catch(() => null);
  if (!idToken || auth.currentUser?.uid !== uid) {
    toast.error('Could not start your export. Please sign in again.');
    return;
  }

  const exportPromise = fetch(`https://us-central1-pumpkinpal-b60be.cloudfunctions.net/exportAllData?timeZone=${Intl.DateTimeFormat().resolvedOptions().timeZone}`, {
    headers: {
      'Authorization': 'Bearer ' + idToken
    }
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      // Format the current date as YYYY-MM-DD
      const date = new Date().toISOString().slice(0, 10);
      a.download = `PumpkinPal_AllData_${date}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    });

 toast.promise(exportPromise, {
      loading: 'Exporting...',
      success: (blob) => {
        trackUserEvent(GA_ACTIONS.EXPORT_DATA, 'UserProfile.exportAllData');
        return 'Export successful';
      },
      error: (err) => {
        trackError(err, 'UserProfile.exportAllData');
        return 'An error occurred during export';
      },
    });
  };

const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
  };

  return (
    <div className="container mx-auto px-4 min-h-screen pb-10">

      <h2 className="text-2xl font-bold mb-2 text-center pt-4 pb-2">User Profile</h2>
      <div className="grid gap-8 md:grid-cols-2">
      <div className="bg-white shadow overflow-hidden rounded-lg p-4">
      <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 text-left">Account Information</h3>
      {loadFailed && <p role="alert">Unable to load your preferences. Reload before saving changes.</p>}
      <form onSubmit={updatePreferences} className="space-y-4 text-left">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input type="email" value={auth.currentUser ? auth.currentUser.email : ''} readOnly className="mt-1 w-full p-2 border-2 border-gray-300 bg-gray-100 rounded" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Preferred Measurement Unit
          </label>
          <select value={preferredUnit} onChange={e => setPreferredUnit(e.target.value)} className="mt-1 w-full p-2 border-2 border-gray-300 rounded">
            <option value="cm">cm</option>
            <option value="in">in</option>
          </select>
        </div>
        <div>
          <label htmlFor="big-pumpkins-url" className="block text-sm font-medium text-gray-700">BigPumpkins profile URL (optional)</label>
          <input id="big-pumpkins-url" type="url" inputMode="url" placeholder="https://www.bigpumpkins.com/…"
            className="mt-1 w-full p-2 border-2 border-gray-300 rounded"
            value={publicUrl} onChange={event => setPublicUrl(event.target.value)} aria-describedby="profile-note" />
          <p id="profile-note" className="text-sm">Use a public profile or diary link. Never enter a password or a sign-in link.</p>
          {safeUrl && (
            <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="underline">Open BigPumpkins profile ↗</a>
          )}
        </div>
        <div className="text-right">
          <button disabled={loadFailed} type="submit" className="green-button inline-flex items-center justify-center px-2 py-1 border text-sm font-medium rounded-md shadow-sm text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">Save</button>
        </div>
      </form>
    </div>

        <div className="bg-white shadow overflow-hidden rounded-lg p-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 text-left">Change Password</h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="mt-1 w-full p-2 border-2 border-gray-300 rounded" placeholder="Current Password"/>
            </div>
            <div>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-2 border-2 border-gray-300 rounded" placeholder="New Password"/>
            </div>
            <div>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 w-full p-2 border-2 border-gray-300 rounded" placeholder="Confirm New Password"/>
            </div>
            <div className="text-right">
              <button type="submit" className="green-button inline-flex items-center justify-center px-2 py-1 border text-sm font-medium rounded-md shadow-sm text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">Change Password</button>
            </div>
          </form>
        </div>

<div className="bg-white shadow overflow-hidden rounded-lg p-4">
  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 text-left">Account Actions</h3>
  <div className="flex flex-col items-center space-y-4">
    <button onClick={exportAllData} className="green-button text-sm font-medium rounded-md shadow-sm text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 px-4 py-2 w-2/3">Export All Data</button>
    <button onClick={handleLogout} className="green-button text-sm font-medium rounded-md shadow-sm text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 px-4 py-2 w-2/3">Logout</button>
    <button onClick={handleDeleteAccount} className="green-button text-sm font-medium rounded-md shadow-sm text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 px-4 py-2 w-2/3">Delete Account</button>
  </div>

          {showDeleteModal && (
      <div className="modal" style={{display: 'block', position: 'fixed', zIndex: 1, left: 0, top: 0, width: '100%', height: '100%', overflow: 'auto', backgroundColor: 'rgba(0,0,0,0.4)'}}>
        <div className="modal-content" style={{backgroundColor: '#fefefe', margin: '15% auto', padding: '20px', border: '1px solid #888', width: '80%'}}>
          <h2>Confirm Delete Account</h2>
          <p>Your account will be closed in 30 days if you don&apos;t log in again.</p>
         <div className="text-center">
          <button onClick={closeDeleteModal} className="modal-button">Cancel</button>
          <button onClick={confirmDeleteAccount} className="delete-button">Confirm</button>
        </div>
        </div>
      </div>
    )}

        </div>
      </div>
    </div>
  );
}

export default UserProfile;
