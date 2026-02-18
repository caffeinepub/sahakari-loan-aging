import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HELP_CONTENT } from './helpContent';
import { BookOpen } from 'lucide-react';

export default function HelpPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Help & Documentation</h2>
        <p className="text-muted-foreground mt-2">
          Learn how to use the Sahakari Loan Aging platform effectively
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {HELP_CONTENT.import.title}
          </CardTitle>
          <CardDescription>Step-by-step guide to importing and processing CBS data</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {HELP_CONTENT.import.sections.map((section, idx) => (
              <AccordionItem key={idx} value={`import-${idx}`}>
                <AccordionTrigger>{section.heading}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">{section.content}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {HELP_CONTENT.metrics.title}
          </CardTitle>
          <CardDescription>Definitions and calculations for key portfolio metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {HELP_CONTENT.metrics.sections.map((section, idx) => (
              <AccordionItem key={idx} value={`metrics-${idx}`}>
                <AccordionTrigger>{section.heading}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">{section.content}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {HELP_CONTENT.dates.title}
          </CardTitle>
          <CardDescription>How the system handles Nepali (Bikram Sambat) dates</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {HELP_CONTENT.dates.sections.map((section, idx) => (
              <AccordionItem key={idx} value={`dates-${idx}`}>
                <AccordionTrigger>{section.heading}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">{section.content}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {HELP_CONTENT.followup.title}
          </CardTitle>
          <CardDescription>Manage collections tasks and track high-risk loans</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {HELP_CONTENT.followup.sections.map((section, idx) => (
              <AccordionItem key={idx} value={`followup-${idx}`}>
                <AccordionTrigger>{section.heading}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">{section.content}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
