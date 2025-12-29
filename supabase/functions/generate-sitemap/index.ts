import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/xml; charset=utf-8',
}

const BASE_URL = 'https://yakuzasite.vercel.app'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const type = url.searchParams.get('type') || 'index'

    console.log(`Generating sitemap for type: ${type}`)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    let xml = ''

    switch (type) {
      case 'index':
        xml = await generateSitemapIndex(supabase)
        break
      case 'pages':
        xml = generatePagesSitemap()
        break
      case 'products':
        xml = await generateProductsSitemap(supabase)
        break
      case 'blogs':
        xml = await generateBlogsSitemap(supabase)
        break
      case 'jobs':
        xml = await generateJobsSitemap(supabase)
        break
      default:
        xml = await generateSitemapIndex(supabase)
    }

    console.log(`Sitemap generated successfully for type: ${type}`)

    return new Response(xml, {
      headers: corsHeaders,
    })
  } catch (error) {
    console.error('Error generating sitemap:', error)
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?><error>${error.message}</error>`,
      { status: 500, headers: corsHeaders }
    )
  }
})

async function generateSitemapIndex(supabase: any): Promise<string> {
  const today = new Date().toISOString().split('T')[0]

  // Get latest update dates from database
  const { data: latestProduct } = await supabase
    .from('products')
    .select('updated_at')
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .single()

  const { data: latestBlog } = await supabase
    .from('blog_posts')
    .select('updated_at')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })
    .limit(1)
    .single()

  const { data: latestJob } = await supabase
    .from('job_posts')
    .select('updated_at')
    .eq('status', 'active')
    .order('updated_at', { ascending: false })
    .limit(1)
    .single()

  const productLastmod = latestProduct?.updated_at?.split('T')[0] || today
  const blogLastmod = latestBlog?.updated_at?.split('T')[0] || today
  const jobLastmod = latestJob?.updated_at?.split('T')[0] || today

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${BASE_URL}/sitemap-stylesheet.xsl"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/page-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/product-sitemap.xml</loc>
    <lastmod>${productLastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/blog-sitemap.xml</loc>
    <lastmod>${blogLastmod}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/job-sitemap.xml</loc>
    <lastmod>${jobLastmod}</lastmod>
  </sitemap>
</sitemapindex>`
}

function generatePagesSitemap(): string {
  const today = new Date().toISOString().split('T')[0]
  
  const staticPages = [
    { loc: '/', priority: '1.0', changefreq: 'daily' },
    { loc: '/products', priority: '0.9', changefreq: 'daily' },
    { loc: '/blogs', priority: '0.8', changefreq: 'daily' },
    { loc: '/about-us', priority: '0.7', changefreq: 'monthly' },
    { loc: '/become-dealer', priority: '0.7', changefreq: 'monthly' },
    { loc: '/careers', priority: '0.6', changefreq: 'weekly' },
    { loc: '/contact-us', priority: '0.6', changefreq: 'monthly' },
    { loc: '/privacy', priority: '0.4', changefreq: 'yearly' },
    { loc: '/terms', priority: '0.4', changefreq: 'yearly' },
    { loc: '/sitemap', priority: '0.3', changefreq: 'monthly' },
  ]

  const urls = staticPages.map(page => `
  <url>
    <loc>${BASE_URL}${page.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${BASE_URL}/sitemap-stylesheet.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`
}

async function generateProductsSitemap(supabase: any): Promise<string> {
  const { data: products, error } = await supabase
    .from('products')
    .select('slug, updated_at, name, image_url')
    .eq('is_active', true)
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching products:', error)
    throw error
  }

  console.log(`Found ${products?.length || 0} active products`)

  const urls = (products || []).map((product: any) => {
    const lastmod = product.updated_at?.split('T')[0] || new Date().toISOString().split('T')[0]
    const imageTag = product.image_url ? `
    <image:image>
      <image:loc>${product.image_url}</image:loc>
      <image:title>${escapeXml(product.name)}</image:title>
    </image:image>` : ''
    
    return `
  <url>
    <loc>${BASE_URL}/products/${product.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageTag}
  </url>`
  }).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${BASE_URL}/sitemap-stylesheet.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}
</urlset>`
}

async function generateBlogsSitemap(supabase: any): Promise<string> {
  const { data: blogs, error } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, title, featured_image')
    .eq('status', 'published')
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching blogs:', error)
    throw error
  }

  console.log(`Found ${blogs?.length || 0} published blog posts`)

  const urls = (blogs || []).map((blog: any) => {
    const lastmod = blog.updated_at?.split('T')[0] || new Date().toISOString().split('T')[0]
    const imageTag = blog.featured_image ? `
    <image:image>
      <image:loc>${blog.featured_image}</image:loc>
      <image:title>${escapeXml(blog.title)}</image:title>
    </image:image>` : ''
    
    return `
  <url>
    <loc>${BASE_URL}/blogs/${blog.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>${imageTag}
  </url>`
  }).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${BASE_URL}/sitemap-stylesheet.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}
</urlset>`
}

async function generateJobsSitemap(supabase: any): Promise<string> {
  const { data: jobs, error } = await supabase
    .from('job_posts')
    .select('slug, updated_at, title')
    .eq('status', 'active')
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('Error fetching jobs:', error)
    throw error
  }

  console.log(`Found ${jobs?.length || 0} active job posts`)

  const urls = (jobs || []).map((job: any) => {
    const lastmod = job.updated_at?.split('T')[0] || new Date().toISOString().split('T')[0]
    return `
  <url>
    <loc>${BASE_URL}/careers/${job.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>`
  }).join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${BASE_URL}/sitemap-stylesheet.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`
}

function escapeXml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
