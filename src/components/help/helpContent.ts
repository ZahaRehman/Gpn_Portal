import { HelpSection } from "./PageHelpButton";

export const uploadPageHelp = {
  title: "Upload & Feed",
  description: "Learn how to upload your property listings to the platform.",
  sections: [
    {
      title: "Manual Upload",
      content: "Use the 'Upload' tab to manually upload XML/JSON files containing your property listings. Simply drag and drop your files or click to browse.",
    },
    {
      title: "SFTP Auto Feed",
      content: "Set up automated uploads via SFTP! Go to the 'Auto Feed' tab to get your unique SFTP credentials. Your listings will be automatically synced whenever you upload files to your SFTP folder.",
    },
    {
      title: "Supported Formats",
      content: "We support standard real estate XML formats. Make sure your files follow the required schema for successful processing.",
    },
  ] as HelpSection[],
};

export const listingsPageHelp = {
  title: "All Listings",
  description: "View and manage all your property listings in one place.",
  sections: [
    {
      title: "Listing Status",
      content: "Each listing shows its current status: Active (live on the platform), Pending (awaiting processing), or Failed (needs attention).",
    },
    {
      title: "Search & Filter",
      content: "Use the search bar to quickly find listings by address, ID, or other details. Filter by status to focus on specific listings.",
    },
    {
      title: "Pagination",
      content: "Navigate through your listings using the pagination controls. You can also change how many listings to show per page.",
    },
  ] as HelpSection[],
};

export const configurePageHelp = {
  title: "Configure Listings",
  description: "Set up your default agents and listing preferences.",
  sections: [
    {
      title: "Default Agents",
      content: "Add agents who will be automatically assigned to your listings. This saves time when uploading multiple properties.",
    },
    {
      title: "Contact Preferences",
      content: "Set your preferred contact methods and information that will appear on your listings.",
    },
    {
      title: "Listing Defaults",
      content: "Configure default values for common listing fields to streamline your upload process.",
    },
  ] as HelpSection[],
};

export const billingPageHelp = {
  title: "Billing",
  description: "Manage your subscription, payment methods, and view transaction history.",
  sections: [
    {
      title: "Subscription Plan",
      content: "View your current plan and listing limits. Upgrade or downgrade your plan based on your needs.",
    },
    {
      title: "Payment Methods",
      content: "Add or update your payment methods. We accept all major credit cards for secure payments.",
    },
    {
      title: "Transaction History",
      content: "View all your past transactions and download invoices for your records.",
    },
  ] as HelpSection[],
};
