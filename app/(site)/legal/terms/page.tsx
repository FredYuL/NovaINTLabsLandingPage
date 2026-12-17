export const metadata = { title: "Terms | NOVAINT Labs" }

export default function TermsPage() {
    return (
        <div className="container py-24 max-w-[800px]">
             <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>
             <div className="prose prose-neutral dark:prose-invert">
                <p>Last updated: {new Date().toLocaleDateString()}</p>
                <h3>1. Agreement</h3>
                <p>By accessing this website, you agree to these terms.</p>
                <h3>2. Intellectual Property</h3>
                <p>All content on this site is the property of NOVAINT Labs LLC.</p>
            </div>
        </div>
    )
}

