import { Timestamp, FieldValue } from "firebase/firestore";

export interface UserModel {
  uid: string;                                
  firstName: string;
  lastName: string;                        
  email: string;                              
  photoURL?: string;                          
  emailVerified: boolean;                     
  createdAt?: Timestamp | FieldValue | Date;  
  lastLogin?: Timestamp | FieldValue | Date;  
  phoneNumber?: string;                       
}