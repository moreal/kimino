import { connectionCopy as text } from '../presentation/copy';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import ExternalLink from './ExternalLink';

/** Who can sign in: the honest C2S requirement, shown wherever the connect form is. */
export default function CompatibilityNote() {
  return (
    <Card size="sm" class="compatibility-note">
      <CardHeader>
        <CardTitle>{text.needsC2s}</CardTitle>
      </CardHeader>
      <CardContent class="grid gap-1 text-muted-foreground">
        <p>{text.whatIsC2s}</p>
        <p>{text.mastodon}</p>
        <p>
          {text.whereLead} <ExternalLink href={text.oniUrl}>{text.oniLink}</ExternalLink>
          {' · '}
          <ExternalLink href={text.specUrl}>{text.specLink}</ExternalLink>
        </p>
      </CardContent>
    </Card>
  );
}
