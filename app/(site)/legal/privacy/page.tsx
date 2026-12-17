export const metadata = { title: "Privacy | NOVAINT Labs" }

export default function PrivacyPage() {
    return (
        <div className="container py-24 max-w-[800px]">
            <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
            <div className="prose prose-neutral dark:prose-invert">
                <p>Last updated: {new Date().toLocaleDateString()}</p>
                <p>At NOVAINT Labs LLC, we prioritize your privacy. This policy outlines how we handle your data.</p>
                <h3>1. Information Collection</h3>
                <p>We only collect information you voluntarily provide via our contact forms.</p>
                <h3>2. Use of Information</h3>
                <p>We use this information solely to respond to your inquiries.</p>
                <h3>3. No Tracking</h3>
                <p>We do not use third-party tracking cookies.</p>
            </div>
        </div>
    )
}

