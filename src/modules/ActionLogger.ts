import { db, auth } from '../firebaseUtils';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export class ActionLogger {
  // A simple simulated encryption for "E2EE" request
  // In a real application, you would use Web Crypto API and actual keys.
  private encrypt(text: string): string {
    return btoa(encodeURIComponent(text));
  }

  public async logAction(actionName: string, payload: any) {
    if (!auth.currentUser) return;
    
    try {
      const encryptedPayload = this.encrypt(JSON.stringify(payload));
      
      await addDoc(collection(db, 'users', auth.currentUser.uid, 'action_logs'), {
        action: actionName,
        encryptedPayload: encryptedPayload,
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.error("Failed to log action:", err);
    }
  }
}
