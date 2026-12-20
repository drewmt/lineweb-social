<?php

namespace App\Http\Controllers;

use App\Models\SpaceEvent;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

final class EventCalendarController extends Controller
{
    public function __invoke(SpaceEvent $spaceEvent): Response
    {
        Gate::authorize('view', $spaceEvent);
        abort_if($spaceEvent->isCancelled() || $spaceEvent->ends_at->isPast(), 404);

        $url = route('events.show', $spaceEvent);
        $lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Lineweb Social//Space events//EN',
            'BEGIN:VEVENT',
            'UID:'.hash('sha256', $url).'@social',
            'DTSTAMP:'.now()->utc()->format('Ymd\THis\Z'),
            'DTSTART:'.$spaceEvent->starts_at->utc()->format('Ymd\THis\Z'),
            'DTEND:'.$spaceEvent->ends_at->utc()->format('Ymd\THis\Z'),
            'SUMMARY:'.$this->escape($spaceEvent->title),
            'LOCATION:'.$this->escape($spaceEvent->venue ?? 'Online'),
            'URL:'.$url,
            'CLASS:PRIVATE',
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:Upcoming Space event',
            'TRIGGER:-PT15M',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR',
        ];

        return response(implode("\r\n", array_map($this->fold(...), $lines))."\r\n", 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="event-'.$spaceEvent->id.'.ics"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function escape(string $value): string
    {
        return strtr($value, ["\r\n" => '\n', "\r" => '\n', "\n" => '\n', '\\' => '\\\\', ',' => '\,', ';' => '\;']);
    }

    private function fold(string $line): string
    {
        $result = '';
        while (strlen($line) > 75) {
            $part = mb_strcut($line, 0, 75, 'UTF-8');
            $result .= $part."\r\n";
            $line = ' '.substr($line, strlen($part));
        }

        return $result.$line;
    }
}
