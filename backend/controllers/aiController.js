const Complaint = require('../models/Complaint');

/**
 * Rule-based AI analysis fallback (no external API needed)
 */
const analyzeWithRules = (title, description, category) => {
  const text = `${title} ${description}`.toLowerCase();

  // Priority Detection
  let priority = 'Low';
  const criticalKeywords = ['fire', 'explosion', 'flood', 'emergency', 'accident', 'death', 'injury', 'collapse'];
  const highKeywords = ['leakage', 'broken', 'no electricity', 'no water', 'outage', 'dangerous', 'sewage', 'overflow'];
  const mediumKeywords = ['damaged', 'blocked', 'delay', 'problem', 'issue', 'fault', 'not working'];

  if (criticalKeywords.some((k) => text.includes(k))) priority = 'Critical';
  else if (highKeywords.some((k) => text.includes(k))) priority = 'High';
  else if (mediumKeywords.some((k) => text.includes(k))) priority = 'Medium';

  // Department Recommendation
  const departmentMap = {
    'Water Supply': 'Municipal Water Supply Department',
    'Electricity': 'Electricity Distribution Board',
    'Roads & Infrastructure': 'Public Works Department (PWD)',
    'Garbage & Sanitation': 'Municipal Sanitation Department',
    'Public Safety': 'Police & Public Safety Department',
    'Healthcare': 'District Health Authority',
    'Education': 'District Education Office',
    'Transportation': 'Regional Transport Authority',
    'Other': 'General Administration Department',
  };
  const department = departmentMap[category] || 'General Administration Department';

  // Summary
  const words = description.split(' ');
  const summary = words.length > 30 ? words.slice(0, 30).join(' ') + '...' : description;

  // Auto Response
  const priorityMessages = {
    Critical: 'This is a CRITICAL issue. Emergency response team has been alerted and will reach your location within 2 hours.',
    High: 'Your complaint has been assigned HIGH priority. The concerned department will address it within 24 hours.',
    Medium: 'Your complaint is under review. Expected resolution time is 3-5 working days.',
    Low: 'Your complaint has been registered. It will be addressed within 7-10 working days.',
  };

  const autoResponse = `Dear Complainant, Thank you for reporting this issue. ${priorityMessages[priority]} Your complaint reference has been assigned to the ${department}. We appreciate your patience and cooperation.`;

  return { priority, department, summary, autoResponse };
};

/**
 * Call OpenRouter API (OpenAI-compatible format)
 * Supports any model available on openrouter.ai
 */
const analyzeWithOpenRouter = async (title, description, category, location) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct:free';

  const prompt = `You are an AI assistant for a government complaint management system. Analyze the following complaint and respond ONLY with a valid JSON object — no markdown, no extra text.

Complaint Details:
- Title: ${title}
- Category: ${category}
- Location: ${location || 'Not specified'}
- Description: ${description}

Respond with exactly this JSON structure:
{
  "priority": "Low|Medium|High|Critical",
  "department": "Name of the responsible government department",
  "summary": "2-3 sentence summary of the complaint",
  "autoResponse": "Professional response message to the complainant (2-3 sentences)"
}`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
      'X-Title': 'AI Smart Complaint Management System',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a government complaint analysis assistant. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 512,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || '';

  // Extract JSON from response (handles cases where model adds extra text)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Could not parse AI response as JSON');

  return JSON.parse(jsonMatch[0]);
};

/**
 * @desc    Analyze a complaint with AI
 * @route   POST /api/ai/analyze
 * @access  Public
 */
const analyzeComplaint = async (req, res) => {
  try {
    const { title, description, category, location, complaintId } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'title, description, and category are required for analysis',
      });
    }

    let analysis;
    const hasApiKey =
      process.env.OPENROUTER_API_KEY &&
      process.env.OPENROUTER_API_KEY !== 'your_openrouter_api_key_here';

    if (hasApiKey) {
      try {
        analysis = await analyzeWithOpenRouter(title, description, category, location);
        analysis.source = 'openrouter';
        analysis.model = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.1-8b-instruct:free';
      } catch (aiErr) {
        console.warn('OpenRouter API failed, using rule-based fallback:', aiErr.message);
        analysis = analyzeWithRules(title, description, category);
        analysis.source = 'rule-based';
      }
    } else {
      analysis = analyzeWithRules(title, description, category);
      analysis.source = 'rule-based';
    }

    const result = {
      ...analysis,
      analyzedAt: new Date().toISOString(),
    };

    // If complaintId provided, save AI analysis to the complaint document
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, {
        aiAnalysis: {
          priority: result.priority,
          department: result.department,
          summary: result.summary,
          autoResponse: result.autoResponse,
          analyzedAt: result.analyzedAt,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint analyzed successfully',
      data: result,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'AI analysis failed: ' + err.message });
  }
};

module.exports = { analyzeComplaint };
