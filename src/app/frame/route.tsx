import { NextRequest, NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action') || 'home';

  // Generate frame HTML based on action
  const frameHtml = generateFrameHtml(action);

  return new NextResponse(frameHtml, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { untrustedData } = body;
    
    // Handle frame interactions
    const action = untrustedData?.buttonIndex || 1;
    
    let redirectUrl = `${APP_CONFIG.baseUrl}`;
    let frameHtml = '';

    switch (action) {
      case 1: // Connect Wallet
        redirectUrl = `${APP_CONFIG.baseUrl}?action=connect`;
        frameHtml = generateFrameHtml('connect');
        break;
      case 2: // View Collection
        redirectUrl = `${APP_CONFIG.baseUrl}?action=collection`;
        frameHtml = generateFrameHtml('collection');
        break;
      case 3: // Start Battle
        redirectUrl = `${APP_CONFIG.baseUrl}?action=battle`;
        frameHtml = generateFrameHtml('battle');
        break;
      default:
        frameHtml = generateFrameHtml('home');
    }

    return new NextResponse(frameHtml, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Frame POST error:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

function generateFrameHtml(action: string): string {
  const baseUrl = APP_CONFIG.baseUrl;
  
  let title = APP_CONFIG.name;
  let description = APP_CONFIG.description;
  let imageUrl = `${baseUrl}/og-image.png`;
  let buttons = '';

  switch (action) {
    case 'home':
      title = 'NFT Arena Masters';
      description = 'Battle, Upgrade, Conquer: Your NFTs Ultimate Arena';
      buttons = `
        <meta name="fc:frame:button:1" content="🎮 Play Now" />
        <meta name="fc:frame:button:2" content="📖 Learn More" />
      `;
      break;
    
    case 'connect':
      title = 'Connect Your Wallet';
      description = 'Connect your wallet to access your NFT collection';
      buttons = `
        <meta name="fc:frame:button:1" content="🔗 Connect Wallet" />
        <meta name="fc:frame:button:2" content="← Back" />
      `;
      break;
    
    case 'collection':
      title = 'Your NFT Collection';
      description = 'Select NFTs for battle from your collection';
      buttons = `
        <meta name="fc:frame:button:1" content="⚔️ Start Battle" />
        <meta name="fc:frame:button:2" content="📈 Upgrade Traits" />
        <meta name="fc:frame:button:3" content="← Back" />
      `;
      break;
    
    case 'battle':
      title = 'Battle Arena';
      description = 'Your NFTs are ready for battle!';
      buttons = `
        <meta name="fc:frame:button:1" content="🎯 Attack" />
        <meta name="fc:frame:button:2" content="🛡️ Defend" />
        <meta name="fc:frame:button:3" content="✨ Special" />
        <meta name="fc:frame:button:4" content="← Back" />
      `;
      break;
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${title}</title>
        <meta name="description" content="${description}">
        
        <!-- Open Graph -->
        <meta property="og:title" content="${title}">
        <meta property="og:description" content="${description}">
        <meta property="og:image" content="${imageUrl}">
        <meta property="og:url" content="${baseUrl}">
        <meta property="og:type" content="website">
        
        <!-- Twitter -->
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="${title}">
        <meta name="twitter:description" content="${description}">
        <meta name="twitter:image" content="${imageUrl}">
        
        <!-- Farcaster Frame -->
        <meta name="fc:frame" content="vNext">
        <meta name="fc:frame:image" content="${imageUrl}">
        <meta name="fc:frame:image:aspect_ratio" content="1.91:1">
        <meta name="fc:frame:post_url" content="${baseUrl}/frame">
        ${buttons}
        
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #1a1a2e, #16213e);
            color: white;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .container {
            text-align: center;
            max-width: 600px;
          }
          h1 {
            font-size: 2.5rem;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          p {
            font-size: 1.2rem;
            opacity: 0.8;
            margin-bottom: 2rem;
          }
          .cta {
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: transform 0.2s;
          }
          .cta:hover {
            transform: translateY(-2px);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>${title}</h1>
          <p>${description}</p>
          <a href="${baseUrl}" class="cta">Launch App</a>
        </div>
      </body>
    </html>
  `;
}
