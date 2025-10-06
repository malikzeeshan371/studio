'use client';

/**
 * A custom error class designed to be consumed for debugging.
 * It structures the error information to mimic the request object
 * available in Firestore Security Rules.
 */
export class FirestorePermissionError extends Error {
  public request: any;

  constructor({
    operation,
    path,
    request,
  }: {
    operation: string;
    path: string;
    request?: any;
  }) {
    super(
      `Firestore permission denied for ${operation} operation on path: ${path}`
    );
    this.name = 'FirestorePermissionError';
    this.request = request || {}; // Initialize the request property
  }
}

// Keep a similar structure for context but it's not directly used by the new error class
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};
