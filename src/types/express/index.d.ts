import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    tenantId?: string;
    tenantIds?: string[];
    userId?: string;
    userRole?: string;
    hmiId?: string;
    apiKeyId?: string;
  }
}
