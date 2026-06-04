import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://mbhabpylkmnzrebakiye.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjQ0NDMwZjBmLTM0NDEtNDg5ZS1iMzVkLTU2MjI1ODhhMTk4MyJ9.eyJwcm9qZWN0SWQiOiJtYmhhYnB5bGttbnpyZWJha2l5ZSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzgwNTk5Njg4LCJleHAiOjIwOTU5NTk2ODgsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.xebQz7uQMySssgaMoGsvaSY2rZwveRNHWIBAZZZ8_uE';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };