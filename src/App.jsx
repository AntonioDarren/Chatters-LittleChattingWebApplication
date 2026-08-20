import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, setDoc, doc } from 'firebase/firestore';

function App() {
  const [user, setUser] = useState(() => auth.currentUser);
  const [usersList, setUsersList] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsersList(users.filter(u => u.uid !== user.uid)); 
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || !selectedUser) return;

    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(data);
    });
    return () => unsubscribe();
  }, [user, selectedUser]);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    
    const loggedInUser = result.user;
    await setDoc(doc(db, "users", loggedInUser.uid), {
      uid: loggedInUser.uid,
      displayName: loggedInUser.displayName,
      email: loggedInUser.email,
    }, { merge: true });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === "" || !selectedUser) return;

    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    const messageRef = collection(db, "chats", chatId, "messages");

    await addDoc(messageRef, {
      text: newMessage,
      createdAt: serverTimestamp(),
      uid: user.uid,
      displayName: user.displayName,
    });
    setNewMessage(""); 
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <button onClick={loginWithGoogle} className="rounded-lg bg-green-500 px-6 py-3 text-white font-bold">
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen max-w-5xl mx-auto bg-gray-50 border shadow-lg">
      
      {/* SIDEBAR (Contacts) */}
      <aside className="w-1/3 bg-white border-r flex flex-col">
        <header className="bg-gray-200 p-4 font-bold flex justify-between items-center border-b">
          <h1>Chatters</h1>
          <button onClick={() => signOut(auth)} className="text-xs text-red-500 font-bold">Log Out</button>
        </header>
        <div className="overflow-y-auto flex-1">
          {usersList.map(contact => (
            <div 
              key={contact.uid} 
              onClick={() => setSelectedUser(contact)}
              className={`p-4 border-b cursor-pointer hover:bg-gray-100 ${selectedUser?.uid === contact.uid ? 'bg-green-50' : ''}`}
            >
              {contact.displayName}
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="w-2/3 flex flex-col bg-gray-100">
        {selectedUser ? (
          <>
            <header className="bg-green-600 p-4 text-white font-bold shadow-sm">
              Chatting with {selectedUser.displayName}
            </header>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.uid === user.uid ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-lg px-4 py-2 max-w-[70%] ${msg.uid === user.uid ? "bg-green-100 text-right" : "bg-white border"}`}>
                    <p className="text-gray-800">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="flex p-4 bg-gray-200">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full px-4 py-2 outline-none border focus:border-green-500"
              />
              <button type="submit" className="ml-2 rounded-full bg-green-500 px-6 py-2 text-white font-bold">Send</button>
            </form>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            Select a contact to start chatting
          </div>
        )}
      </main>

    </div>
  );
}

export default App;