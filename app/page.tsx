'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

interface SendResult {
  success: boolean;
  message: string;
  sentCount?: number;
  failedCount?: number;
  sentEmails?: string[];
  failedEmails?: { email: string; reason: string }[];
}

export default function Home() {
  const [emails, setEmails] = useState<string[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isHtml, setIsHtml] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  const [expandedSent, setExpandedSent] = useState(false);
  const [expandedFailed, setExpandedFailed] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Flatten and filter email addresses
        const extractedEmails = json
          .flat()
          .filter((cell) => typeof cell === 'string' && cell.includes('@'))
          .map((email) => (email as string).trim());

        setEmails([...new Set(extractedEmails)]); // Remove duplicates
        setResult({
          success: true,
          message: `Loaded ${new Set(extractedEmails).size} unique email addresses`,
        });
      } catch (error) {
        setResult({
          success: false,
          message: 'Error reading file. Make sure it\'s a valid Excel file.',
        });
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
        '.xlsx',
      ],
      'application/vnd.ms-excel': ['.xls'],
    },
  });

  const handleSend = async () => {
    if (!emails.length) {
      setResult({
        success: false,
        message: 'Please upload an Excel file with email addresses',
      });
      return;
    }

    if (!subject.trim()) {
      setResult({
        success: false,
        message: 'Please enter a subject',
      });
      return;
    }

    if (!body.trim()) {
      setResult({
        success: false,
        message: 'Please enter a message body',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/send-emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emails,
          subject,
          body,
          isHtml,
        }),
      });

      const data = await response.json();
      setResult(data);

      if (data.success) {
        setSubject('');
        setBody('');
        setIsHtml(false);
        setEmails([]);
      }
    } catch (error) {
      setResult({
        success: false,
        message: 'Error sending emails. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            Bulk Email Sender
          </h1>

          {/* File Upload */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Upload Excel File
            </label>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
                isDragActive
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
              {isDragActive ? (
                <p className="text-indigo-600 font-medium">Drop file here...</p>
              ) : (
                <div>
                  <p className="text-gray-700 font-medium">
                    Drag & drop your Excel file here
                  </p>
                  <p className="text-gray-500 text-sm">or click to select</p>
                  <p className="text-gray-400 text-xs mt-2">
                    (Excel files with email addresses in any column)
                  </p>
                </div>
              )}
            </div>
            {emails.length > 0 && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-800">
                ✓ {emails.length} email addresses loaded
              </div>
            )}
          </div>

          {/* Subject */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Body */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Email Body
              </label>
              <label className="flex items-center text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isHtml}
                  onChange={(e) => setIsHtml(e.target.checked)}
                  className="mr-2 w-4 h-4 rounded"
                />
                HTML Format
              </label>
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                isHtml
                  ? 'Enter HTML content (e.g., <h1>Hello</h1><p>Body text</p>)'
                  : 'Enter email body text'
              }
              rows={10}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono text-sm"
            />
            {isHtml && (
              <p className="text-xs text-gray-500 mt-2">
                You can use HTML tags for formatting
              </p>
            )}
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={loading || !emails.length || !subject || !body}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send Emails
              </>
            )}
          </button>

          {/* Result Message */}
          {result && (
            <div className="mt-6 space-y-4">
              <div
                className={`p-4 rounded-lg flex gap-3 ${
                  result.success
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                {result.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p
                    className={`font-medium ${
                      result.success ? 'text-green-800' : 'text-red-800'
                    }`}
                  >
                    {result.message}
                  </p>
                  {result.sentCount !== undefined && (
                    <p
                      className={`text-sm ${
                        result.success ? 'text-green-700' : 'text-red-700'
                      }`}
                    >
                      Sent: {result.sentCount} | Failed: {result.failedCount}
                    </p>
                  )}
                </div>
              </div>

              {/* Sent Emails Section */}
              {result.sentEmails && result.sentEmails.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg">
                  <button
                    onClick={() => setExpandedSent(!expandedSent)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-green-100 rounded-lg transition"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-green-800">
                        Sent ({result.sentEmails.length})
                      </span>
                    </div>
                    <svg
                      className={`w-4 h-4 text-green-600 transition-transform ${
                        expandedSent ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </button>
                  {expandedSent && (
                    <div className="px-4 pb-3 max-h-64 overflow-y-auto">
                      {result.sentEmails.map((email, idx) => (
                        <div
                          key={idx}
                          className="py-2 px-2 text-sm text-green-800 border-b border-green-100 last:border-b-0"
                        >
                          ✓ {email}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Failed Emails Section */}
              {result.failedEmails && result.failedEmails.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg">
                  <button
                    onClick={() => setExpandedFailed(!expandedFailed)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-red-100 rounded-lg transition"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <span className="font-medium text-red-800">
                        Failed ({result.failedEmails.length})
                      </span>
                    </div>
                    <svg
                      className={`w-4 h-4 text-red-600 transition-transform ${
                        expandedFailed ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </button>
                  {expandedFailed && (
                    <div className="px-4 pb-3 max-h-64 overflow-y-auto">
                      {result.failedEmails.map((item, idx) => (
                        <div
                          key={idx}
                          className="py-2 px-2 text-sm text-red-800 border-b border-red-100 last:border-b-0"
                        >
                          <div className="font-medium">✗ {item.email}</div>
                          <div className="text-xs text-red-700 mt-0.5">
                            {item.reason}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
