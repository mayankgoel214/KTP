import OpenAI from 'openai';
import { API_KEYS, OPENAI_CONFIG, hasOpenAIKey } from '../../constants/Config';

const openai = new OpenAI({
  apiKey: API_KEYS.OPENAI,
});

// Shown when no key is configured. The safety tips, route scoring and SOS
// features are local, so the rest of the app keeps working without a model.
export const AI_UNCONFIGURED_MESSAGE =
  'The AI advisor is not live in this build — no OpenAI key is configured. ' +
  'Safety tips, route scoring and SOS all work offline. In an emergency call ' +
  '911, or VT campus police at 540-231-6411.';

/**
 * HerGuardian AI - Safety Advisor Service
 * Provides context-aware safety advice using GPT-4o mini
 */

export const getSafetyAdvice = async (userMessage, context = {}) => {
  if (!hasOpenAIKey()) {
    return {
      success: false,
      message: AI_UNCONFIGURED_MESSAGE,
      isAPIKeyError: true,
    };
  }

  try {
    const systemPrompt = buildSystemPrompt(context);

    const completion = await openai.chat.completions.create({
      model: OPENAI_CONFIG.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: OPENAI_CONFIG.temperature,
      max_tokens: OPENAI_CONFIG.maxTokens,
    });

    return {
      success: true,
      message: completion.choices[0].message.content,
      usage: completion.usage,
    };
  } catch (error) {
    console.error('Error getting safety advice:', error);

    // Check if it's an API key error
    if (error.status === 401 || error.message?.includes('API key')) {
      return {
        success: false,
        error: error.message,
        message: 'OpenAI API key is invalid. Contact campus police at 540-231-6411 for immediate help.',
        isAPIKeyError: true,
      };
    }

    return {
      success: false,
      error: error.message,
      message: 'Sorry, I encountered an error. Please try again or contact campus police at 540-231-6411 for immediate help.',
    };
  }
};

/**
 * Get contextual safety recommendations based on location and time
 */
export const getContextualRecommendations = async (location, timeOfDay, weather = 'clear') => {
  const contextPrompt = `
Current situation:
- Location: VT Campus (${location.name || 'unknown area'})
- Time: ${timeOfDay}
- Weather: ${weather}

Provide 3 specific safety recommendations for this situation.
  `;

  return await getSafetyAdvice(contextPrompt, {
    location,
    timeOfDay,
    weather,
  });
};

/**
 * Get emergency response guidance
 */
export const getEmergencyGuidance = async (situation) => {
  const emergencyPrompt = `
Emergency situation: ${situation}

Provide immediate, actionable steps to handle this safely. Keep it brief and prioritize safety.
  `;

  return await getSafetyAdvice(emergencyPrompt, {
    isEmergency: true,
  });
};

/**
 * Analyze route safety and provide insights
 */
export const analyzeRouteSafety = async (routeData, safetyScore) => {
  const routePrompt = `
Route information:
- Safety score: ${safetyScore}/100
- Distance: ${routeData.distance}
- Estimated time: ${routeData.duration}
- Key concerns: ${routeData.concerns?.join(', ') || 'none'}

Provide a brief safety assessment and any specific precautions to take.
  `;

  return await getSafetyAdvice(routePrompt, {
    routeData,
    safetyScore,
  });
};

/**
 * Build context-aware system prompt
 */
const buildSystemPrompt = (context) => {
  let prompt = OPENAI_CONFIG.systemPrompt;

  // Add location context
  if (context.location) {
    prompt += `\n\nCurrent location context: ${JSON.stringify(context.location)}`;
  }

  // Add time context
  if (context.timeOfDay) {
    prompt += `\nCurrent time: ${context.timeOfDay}`;
  }

  // Add weather context
  if (context.weather) {
    prompt += `\nWeather conditions: ${context.weather}`;
  }

  // Emergency mode
  if (context.isEmergency) {
    prompt += '\n\nIMPORTANT: This is an emergency situation. Provide immediate, clear, actionable guidance. Prioritize safety above all else.';
  }

  // Add VT-specific resources
  prompt += `

VT Campus Resources:
- Campus Police: 540-231-6411
- Emergency Blue Lights: Located throughout campus
- Women's Center: 540-231-7806
- 24/7 Counseling: 540-231-6557
  `;

  return prompt;
};

/**
 * Chat with HerGuardian AI (maintains conversation history)
 */
export const chatWithAdvisor = async (messages) => {
  if (!hasOpenAIKey()) {
    return {
      success: false,
      message: AI_UNCONFIGURED_MESSAGE,
      role: 'assistant',
      isAPIKeyError: true,
      isUnconfigured: true,
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: OPENAI_CONFIG.model,
      messages: [
        { role: 'system', content: OPENAI_CONFIG.systemPrompt },
        ...messages,
      ],
      temperature: OPENAI_CONFIG.temperature,
      max_tokens: OPENAI_CONFIG.maxTokens,
    });

    return {
      success: true,
      message: completion.choices[0].message.content,
      role: 'assistant',
    };
  } catch (error) {
    console.error('Error in chat:', error);

    // Check if it's an API key error
    if (error.status === 401 || error.message?.includes('API key')) {
      return {
        success: false,
        error: error.message,
        message: 'OpenAI API key is invalid or expired. Please update your API key in the .env file to use the AI Safety Advisor feature.',
        isAPIKeyError: true,
      };
    }

    return {
      success: false,
      error: error.message,
      message: 'Sorry, I encountered an error. Please try again.',
    };
  }
};
