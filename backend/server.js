import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { processHierarchies } from './treeProcessor.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const userId = process.env.USER_ID;
const emailId = process.env.EMAIL_ID;
const collegeRollNumber = process.env.COLLEGE_ROLL_NUMBER;

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;

    if (!userId || !emailId || !collegeRollNumber) {
      return res.status(500).json({
        success: false,
        error: 'Missing identity configuration. Set USER_ID, EMAIL_ID, and COLLEGE_ROLL_NUMBER in the environment.'
      });
    }

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request body. Field "data" must be an array of strings.'
      });
    }

    const result = processHierarchies(data);

    return res.json({
      user_id: userId,
      email_id: emailId,
      college_roll_number: collegeRollNumber,
      ...result
    });
  } catch (error) {
    console.error('Error processing hierarchies:', error);
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while processing the request.'
    });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
