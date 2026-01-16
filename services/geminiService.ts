
import { GoogleGenAI } from "@google/genai";
import { PhotoStyle, AspectRatio } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to wait to avoid hitting rate limits instantly if we parallelize too aggressively
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface GenerationResult {
  imageUrl: string;
  usage: number;
}

export const generateProductVariation = async (
  base64Image: string,
  style: PhotoStyle,
  ratio: AspectRatio,
  variationIndex: number
): Promise<GenerationResult> => {
  try {
    // Clean the base64 string if it contains metadata
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    // Construct a specific prompt based on style
    let promptText = "Transform this image into a professional product photograph.";
    
    switch (style) {
      case PhotoStyle.WHITE_BG:
        promptText += " Pure white background, high-key lighting, soft natural shadows, clean e-commerce standard shot, studio isolation.";
        break;
      case PhotoStyle.FLAT_LAY:
        promptText += " Flat lay photography, top-down view (bird's-eye view), organized arrangement, balanced composition on a clean surface.";
        break;
      case PhotoStyle.PACKAGING:
        promptText += " Focus on packaging design, sharp details on labels and typography, studio lighting to highlight box textures and materials.";
        break;
      case PhotoStyle.SIMPLE:
        promptText += " Simple composition, zero distractions, neutral background, focus purely on the product form and elegance.";
        break;
      case PhotoStyle.FLOATING:
        promptText += " Levitation photography, product floating in mid-air, magical anti-gravity effect, dynamic shadows underneath, surreal.";
        break;
      case PhotoStyle.LIFESTYLE:
        promptText += " Lifestyle photography, showing the product in a realistic daily environment, blurred background (bokeh), natural styling.";
        break;
      case PhotoStyle.IN_USE:
        promptText += " Action shot showing the product being used for its intended purpose, dynamic context, practical application demonstration.";
        break;
      case PhotoStyle.STORYTELLING:
        promptText += " Visual storytelling, set design that tells a narrative about the brand identity, propped with relevant context items.";
        break;
      case PhotoStyle.HUMAN:
        promptText += " Human interaction, showing hands holding or touching the product, human element, skin tones, sense of scale and touch.";
        break;
      case PhotoStyle.OUTDOOR:
        promptText += " Outdoor lifestyle, natural sunlight, golden hour, nature or urban exterior background, fresh and airy atmosphere.";
        break;
      case PhotoStyle.MINIMALIST:
        promptText += " Minimalist aesthetic, negative space, soft pastel or monochromatic tones, geometric shadows, clean lines.";
        break;
      case PhotoStyle.LUXURY:
        promptText += " Luxury premium look, dark or gold tones, dramatic lighting, reflection on glossy surfaces, high-end commercial vibe.";
        break;
      case PhotoStyle.MOODY:
        promptText += " Dark and moody photography, low-key lighting, dramatic shadows, emotional atmosphere, rich textures.";
        break;
      case PhotoStyle.COLORFUL:
        promptText += " Pop art color, vibrant solid background, contrasting bold colors, energetic and playful, saturated tones.";
        break;
      case PhotoStyle.ARTISTIC:
        promptText += " Artistic conceptual shot, abstract elements, avant-garde composition, creative lighting, gallery quality.";
        break;
      case PhotoStyle.MACRO:
        promptText += " Macro photography, extreme close-up, focus on texture and material details, shallow depth of field.";
        break;
      case PhotoStyle.TEXTURE:
        promptText += " Texture detail shot, highlighting the surface finish, grain, fabric, or material quality of the product.";
        break;
      case PhotoStyle.MOTION:
        promptText += " High-speed photography, motion blur or frozen action, water splash, powder explosion, or dynamic movement effects.";
        break;
      case PhotoStyle.COMPARISON:
        promptText += " Split composition or result-oriented shot, visual demonstration of the product's effect or transformation.";
        break;
      case PhotoStyle.CREATIVE:
        promptText += " Creative advertising campaign shot, unique perspective, bold props, magazine editorial style, eye-catching.";
        break;
      default:
        promptText += " Professional studio photography, clean lighting.";
    }

    promptText += ` Variation ${variationIndex + 1}. Ensure the product remains the main focus and looks photorealistic. High resolution 4k.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: promptText,
          },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64,
            },
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: ratio,
        }
      }
    });

    const usage = response.usageMetadata?.totalTokenCount || 0;

    // Extract image from response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return {
            imageUrl: `data:image/png;base64,${part.inlineData.data}`,
            usage
          };
        }
      }
    }

    throw new Error("No image data found in response");

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
