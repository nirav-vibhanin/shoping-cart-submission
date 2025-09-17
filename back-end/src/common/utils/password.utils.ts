import * as bcrypt from 'bcrypt';

export const PASSWORD_SALT_ROUNDS = 10;

export interface PasswordValidationResult {
  isValid: boolean;
  error?: string;
}

export const validatePassword = (password: string): PasswordValidationResult => {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { 
      isValid: false, 
      error: 'Password must be at least 8 characters long' 
    };
  }

  if (!/[A-Z]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one uppercase letter' 
    };
  }

  if (!/[a-z]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one lowercase letter' 
    };
  }

  if (!/[0-9]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one number' 
    };
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one special character' 
    };
  }

  return { isValid: true };
};

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(PASSWORD_SALT_ROUNDS);
  return bcrypt.hash(password, salt);
};

export const comparePasswords = async (
  plainTextPassword: string, 
  hashedPassword: string
): Promise<boolean> => {
  try {
    if (!plainTextPassword || !hashedPassword) {
      console.error('Missing password or hash for comparison');
      return false;
    }
    
    console.log('Comparing passwords...');
    
    const cleanPassword = plainTextPassword.trim();
    
    const isBcryptHash = hashedPassword.startsWith('$2a$') || 
                         hashedPassword.startsWith('$2b$') || 
                         hashedPassword.startsWith('$2y$');
    
    if (!isBcryptHash) {
      console.error('Stored password is not a valid bcrypt hash');
      return false;
    }
    
    console.log(`Plain text length: ${cleanPassword.length} chars`);
    console.log(`Hashed password: ${hashedPassword.substring(0, 15)}...`);
    
    const isMatch = await bcrypt.compare(cleanPassword, hashedPassword);
    
    if (!isMatch) {
      const rawMatch = await bcrypt.compare(plainTextPassword, hashedPassword);
      if (rawMatch) {
        return true;
      }
    }
    
    
    return isMatch;
    
  } catch (error) {
    
    // Log more detailed error information
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    
    return false;
  }
};
