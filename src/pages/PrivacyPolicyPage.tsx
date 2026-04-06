const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-rea-snowgun-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Main content with red theme border */}
        <div className="bg-white rounded-lg border-2 border-rea-red/20 shadow-lg overflow-hidden">
          <div className="border-t-4 border-rea-red bg-white p-8">
            <div className="prose prose-gray max-w-none">
              <h1 className="text-3xl font-bold text-rea-snowgun-800 mb-2">
                REA Group Global Property Network Publishing Portal — Privacy Policy
              </h1>

              <p className="text-rea-snowgun-600 mb-2">
                <strong>Operated by Noobill Pty Ltd (ACN 626 844 273)</strong>
              </p>

              <p className="text-rea-snowgun-600 mb-6">
                <strong>Effective Date:</strong> 15 Dec 2025
              </p>

              <div className="space-y-6">
                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">1. Introduction</h3>
                  <p className="text-rea-snowgun-700 mb-3">
                    Welcome to the REA Group Global Property Network Publishing Portal ("Portal"), operated by Noobill
                    Pty Ltd ("Noobill", "we", "us", "our"). We are committed to protecting your privacy and supporting
                    Agencies with a transparent, reliable experience when using the Portal.
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    We strive to manage your data responsibly and securely, and to continually improve the tools and
                    services we provide, while ensuring compliance with relevant privacy laws.
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    This Privacy Policy explains how we collect, use, store, share and protect your information. By
                    accessing or using the Portal, you agree to the practices described in this Policy.
                  </p>
                  <p className="text-rea-snowgun-700">If you do not agree, please discontinue use of the Portal.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">2. Scope of this Policy</h3>
                  <p className="text-rea-snowgun-700 mb-2">This Policy applies to all:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Users of the Portal</li>
                    <li>• Agencies onboarding through the Portal</li>
                    <li>
                      • Listing data submitted for processing and delivery to the REA Global Property Network ("GPN")
                    </li>
                    <li>• Future modules, including advertising tools, lead management, analytics or CRM features</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">This Policy does not apply to:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• REA Group's handling of GPN data</li>
                    <li>• Third-party websites or services you access outside the Portal</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-3">
                    Please review REA Group's Privacy Policy to understand how REA handles listing data once received:{" "}
                    <a href="https://www.realestate.com.au/privacy-centre" className="text-rea-red hover:underline">
                      https://www.realestate.com.au/privacy-centre
                    </a>
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    2.1 Data Controller and Processor Roles
                  </h4>
                  <p className="text-rea-snowgun-700 mb-2">For the purposes of data protection laws:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>
                      • You (the Agency) act as the data controller for property listings and any personal data
                      contained in User Content you upload
                    </li>
                    <li>• Noobill acts as a data processor when processing User Content on your behalf</li>
                    <li>
                      • Noobill acts as a data controller for your account information, verification documents, and
                      platform usage data
                    </li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    This means you are responsible for ensuring you have lawful basis to process and upload any personal
                    data contained in listings (e.g., landlord contact information, tenant details).
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">3. Information We Collect</h3>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">3.1 Information You Provide</h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    We may collect the following information when you register or use the Portal:
                  </p>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Agency & Account Information</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Agency name, address, country of operation</li>
                    <li>• Contact person details</li>
                    <li>• Secondary email, phone number</li>
                    <li>• Identification documents (e.g., passport, national ID)</li>
                    <li>• Real estate licence or eligibility documentation</li>
                    <li>• Payment and billing details (processed through secure providers such as Stripe)</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Listing Data (User Content)</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• XML listing feeds</li>
                    <li>• Manually created listings</li>
                    <li>• Photos, videos, documents</li>
                    <li>• URLs for automated scraping</li>
                    <li>• Property metadata (address, price, features, description, geolocation, etc.)</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Support & Communication</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Emails, inquiries, and support requests</li>
                    <li>• Feedback relating to Portal performance or issues</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    3.2 Information We Collect Automatically
                  </h4>
                  <p className="text-rea-snowgun-700 mb-2">When you use the Portal, we may automatically collect:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Device information</li>
                    <li>• Browser type, operating system</li>
                    <li>• IP address and approximate location</li>
                    <li>• Access logs, usage metrics, and actions taken in the Portal</li>
                    <li>• Upload timestamps, file validation metrics</li>
                    <li>• Error logs, analytical insights for improving platform reliability</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    3.3 Information Obtained from Third Parties
                  </h4>
                  <p className="text-rea-snowgun-700 mb-2">We may receive information from:</p>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• Identity or document verification partners</li>
                    <li>• Payment processors (Stripe)</li>
                    <li>• Cloud service providers</li>
                    <li>• Agencies providing data on behalf of other employees/users</li>
                    <li>• Public sources (for automated listing scraping if URL submission is used)</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">4. How We Use Your Information</h3>
                  <p className="text-rea-snowgun-700 mb-2">We may use your information to:</p>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Core Platform Functions</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Verify agencies and users</li>
                    <li>• Process XML uploads and transform listing data</li>
                    <li>• Standardise data for REA Group ingestion</li>
                    <li>• Publish listings to the Global Property Network</li>
                    <li>• Provide account management, notifications, and reporting</li>
                    <li>• Support billing and subscription services</li>
                    <li>• Detect and prevent fraudulent or misleading listings</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>AI-Assisted Processing</strong>
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    We use automated and AI tools to improve and transform listing data.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    We aim to make data more consistent, readable and compliant with GPN requirements, but AI outputs
                    may not always be accurate.
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    You remain responsible for reviewing and confirming all listing content before publication.
                  </p>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Improvement & Analytics</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Monitor system stability</li>
                    <li>• Improve listing accuracy and processing pipelines</li>
                    <li>• Enhance quality, relevance and performance of future tools</li>
                    <li>• Analyse aggregated, non-identifiable metrics</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Future Modules (Advertising / CRM / Lead Management)</strong>
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">If future products are introduced, we may use data to:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Deliver advertising or promotion services</li>
                    <li>• Provide analytics or insights</li>
                    <li>• Support lead routing and CRM functionality</li>
                    <li>• Improve listing visibility or engagement tools</li>
                  </ul>
                  <p className="text-rea-snowgun-700">You will be informed if additional terms apply.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">5. Legal Basis (Where Required)</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Where privacy laws require a specific legal basis (e.g., GDPR regions), we rely on:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Performance of a contract (providing Portal services)</li>
                    <li>• Your consent (e.g., document upload, optional modules)</li>
                    <li>• Our legitimate interests (security, fraud prevention, analytics)</li>
                    <li>• Compliance with legal obligations</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    Users outside these jurisdictions receive equivalent privacy protection as described in this Policy.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">6. How We Share Your Information</h3>
                  <p className="text-rea-snowgun-700 mb-3">
                    We may share data with the following parties only as necessary:
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">6.1 REA Group</h4>
                  <p className="text-rea-snowgun-700 mb-2">To publish listings to the Global Property Network.</p>
                  <p className="text-rea-snowgun-700 mb-2">
                    REA may apply its own rules, policies and privacy practices.
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    REA does not receive your personal profile information, unless required for compliance or
                    operational reasons.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">6.2 Service Providers</h4>
                  <p className="text-rea-snowgun-700 mb-2">Including:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Cloud hosting providers (AWS, Google Cloud, or others)</li>
                    <li>
                      • AI model providers (industry-standard secured AI platforms; providers may change over time)
                    </li>
                    <li>• Payment processors (Stripe)</li>
                    <li>• Analytics and monitoring tools</li>
                    <li>• Security and compliance vendors</li>
                    <li>• Optional CRM, automation or integration partners (if future modules are enabled)</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-3">
                    These providers may be located in Australia, the United States, or other regions depending on
                    infrastructure availability.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">6.2.1 Sub-processors List</h4>
                  <p className="text-rea-snowgun-700 mb-2">Current sub-processors include:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Cloud Infrastructure: Amazon Web Services (AWS), Google Cloud Platform, Supabase</li>
                    <li>• Payment Processing: Stripe, Inc.</li>
                    <li>• AI Processing: Claude/Anthropic, OpenAI, or Google</li>
                    <li>• Analytics: Google Analytics, Databricks</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">
                    An up-to-date list is available upon request at{" "}
                    <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                      george@ayla-app.com
                    </a>
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    We will notify you of material changes to sub-processors where required by law or contract.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    6.3 Legal, Regulatory or Compliance
                  </h4>
                  <p className="text-rea-snowgun-700 mb-2">We may disclose information if:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Required by law, court order or regulatory authority</li>
                    <li>• Needed to enforce our Terms & Conditions</li>
                    <li>• Required to prevent fraud or protect system integrity</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">6.4 Business Transactions</h4>
                  <p className="text-rea-snowgun-700">
                    If Noobill undergoes restructuring, investment, or acquisition, your data may be transferred in
                    accordance with applicable laws and with notice where required.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">7. International Data Transfers</h3>
                  <p className="text-rea-snowgun-700 mb-2">Your information may be processed or stored in:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Australia</li>
                    <li>• United States</li>
                    <li>• Other global regions depending on cloud providers</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    We will take reasonable steps to protect your information consistent with this Policy, regardless of
                    where it is stored or transferred.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">8. Cookies and Tracking</h3>
                  <p className="text-rea-snowgun-700 mb-2">The Portal may use cookies or similar technologies to:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Maintain session security</li>
                    <li>• Improve user experience</li>
                    <li>• Analyse system performance</li>
                  </ul>
                  <p className="text-rea-snowgun-700">You may control cookie preferences through your browser.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">9. Data Retention</h3>
                  <p className="text-rea-snowgun-700 mb-2">We retain different types of data for different periods:</p>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Account & Verification Data:</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Active accounts: Duration of service plus 7 years (for compliance)</li>
                    <li>• Deleted accounts: 30 days grace period, then permanently deleted</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Listing Data:</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Active listings: Duration of service</li>
                    <li>
                      • Deleted listings: Immediately removed from Portal; may remain in REA GPN subject to REA's
                      retention policies
                    </li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Logs & Analytics:</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Security logs: 12 months</li>
                    <li>• Audit logs: 7 years (legal requirement)</li>
                    <li>• Usage analytics: 24 months (aggregated, anonymised)</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Payment Records:</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• 7 years (tax and accounting law requirements)</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-3">
                    You may request early deletion by contacting us, subject to legal obligations.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">9.1 Account Deletion</h4>
                  <p className="text-rea-snowgun-700 mb-2">If you delete your account:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Your personal profile and agency information will be deleted</li>
                    <li>• Listing data stored within the Portal will be deleted</li>
                    <li>• Your listings will be removed from the REA Global Property Network</li>
                    <li>• Audit, security and operational logs may be retained as permitted by law</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">9.2 User-Initiated Data Export</h4>
                  <p className="text-rea-snowgun-700 mb-2">Before deletion, you may request data export.</p>
                  <p className="text-rea-snowgun-700">
                    We will make reasonable efforts to assist but do not guarantee timing or completeness.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">10. Security Measures</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    We take reasonable steps to protect your information, including:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Encryption in transit</li>
                    <li>• Access controls and authentication</li>
                    <li>• Secure file ingestion pipelines</li>
                    <li>• Monitoring and anomaly detection</li>
                    <li>• Use of reputable cloud and AI infrastructure providers</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-3">
                    No system is completely secure, and we cannot guarantee absolute protection.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">10.1 Data Breach Notification</h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    In the unlikely event of a data breach affecting your information:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• We will notify affected users and relevant authorities as required by law</li>
                    <li>
                      • For GDPR-covered users, notification will occur within 72 hours of becoming aware of a breach,
                      where feasible
                    </li>
                    <li>
                      • We will provide information about the nature of the breach and steps taken to mitigate harm
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">11. Your Rights</h3>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">11.1 General Rights</h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    Depending on your location, you may have rights including:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Right of Access: Request a copy of your personal data</li>
                    <li>• Right to Rectification: Correct inaccurate information</li>
                    <li>• Right to Erasure ("Right to be Forgotten"): Request deletion</li>
                    <li>• Right to Data Portability: Receive your data in machine-readable format</li>
                    <li>• Right to Restrict Processing: Limit how we use your data</li>
                    <li>• Right to Object: Object to processing based on legitimate interests</li>
                    <li>• Right to Withdraw Consent: Where processing is based on consent</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    11.2 GDPR-Specific Rights (EU/EEA/UK Users)
                  </h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    If you are located in the European Economic Area, United Kingdom, or Switzerland, you have
                    additional protections under GDPR/UK GDPR, including:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• The right to lodge a complaint with your local supervisory authority</li>
                    <li>• The right to be informed of data breaches affecting you</li>
                    <li>• Enhanced rights regarding automated decision-making</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">11.3 How to Exercise Rights</h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    To exercise any of these rights, contact us at{" "}
                    <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                      george@ayla-app.com
                    </a>{" "}
                    with:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Your agency name and registered email</li>
                    <li>• Description of your request</li>
                    <li>• Proof of identity (for security purposes)</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">We will respond within:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• 30 days for general requests</li>
                    <li>• 30 days for GDPR requests (may be extended to 60 days in complex cases)</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">
                    11.4 Data Processing Agreement (DPA)
                  </h4>
                  <p className="text-rea-snowgun-700">
                    EU/UK agencies may request a Data Processing Agreement by contacting{" "}
                    <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                      george@ayla-app.com
                    </a>
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">12. Children</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    The Portal is not intended for minors or individuals under 18.
                  </p>
                  <p className="text-rea-snowgun-700">We do not knowingly collect information from children.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">13. Third-Party Links</h3>
                  <p className="text-rea-snowgun-700 mb-2">The Portal may contain links to third-party websites.</p>
                  <p className="text-rea-snowgun-700">
                    We are not responsible for their content, policies or practices.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">14. Changes to This Policy</h3>
                  <p className="text-rea-snowgun-700 mb-2">We may update this Privacy Policy from time to time.</p>
                  <p className="text-rea-snowgun-700 mb-2">
                    Continued use of the Portal constitutes acceptance of any updated version.
                  </p>
                  <p className="text-rea-snowgun-700">
                    Material changes will be communicated through the Portal interface.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">15. Contact Us</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    For questions about this Policy or your information, please contact:
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Noobill Pty Ltd</strong>
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    Email:{" "}
                    <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                      george@ayla-app.com
                    </a>
                  </p>
                  <p className="text-rea-snowgun-700">Address: 6/17 Park Lane, South Yarra, VIC 3141, Australia</p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
