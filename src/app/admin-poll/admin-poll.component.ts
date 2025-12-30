import { Component, OnInit, ViewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ActivatedRoute } from '@angular/router';
import { PollService } from '../poll-service.service';
import { Poll, User, PollChoice, PollCommentElement, ChoiceUser } from '../model/model';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import { FullCalendarComponent } from '@fullcalendar/angular';

@Component({
  selector: 'app-admin-poll',
  templateUrl: './admin-poll.component.html',
  styleUrls: ['./admin-poll.component.css'],
  providers: [MessageService, PollService, FullCalendarComponent]

})
export class AdminPollComponent implements OnInit {

  constructor(public messageService: MessageService, private actRoute: ActivatedRoute, private pollService: PollService) { }
  slugid: string;
  poll: Poll;
  events: EventInput[] = [];
  uniqueUsers: User[] = [];
  userChoices: Map<number, PollChoice[]> = new Map();
  comments: PollCommentElement[];

  ngOnInit(): void {
    this.actRoute.paramMap.subscribe(params => {
      this.slugid = params.get('slugadminid');
      this.pollService.getPollBySlugAdminId(this.slugid).subscribe(p => {
        this.poll = p;
        if (p != null){
          this.pollService.getComentsBySlugId(this.poll?.slug).subscribe(cs => this.comments = cs);
        }
        this.uniqueUsers.splice(0, this.uniqueUsers.length);
        this.poll.pollChoices.forEach(pc => {
          pc.users.forEach(user => {
            if (this.uniqueUsers.filter(us => us.id === user.id).length  === 0 ){
              this.uniqueUsers.push(user);
              this.userChoices.set(user.id, []);
            }
          });

          const evt =
          {
            title: '',
            start: pc.startDate,
            end: pc.endDate,
            resourceEditable: false,
            eventResizableFromStart: false,
            backgroundColor: 'red',
            extendedProps: {
              choiceid: pc.id,
              selected: false
            },
          };
          this.events.push(evt);
        });
        this.poll.pollChoices.forEach(pc => {
          pc.users.forEach(us => {
              this.userChoices.get(us.id).push(pc);
          });
        });

      });
    });


  }


  selectEvent($event: any, event: EventInput): void{
    this.pollService.selectEvent(event.extendedProps.choiceid).subscribe(e => {
      this.messageService.add({
        severity: 'success',
        summary: 'Données enregistrées',
        detail: 'Le sondage est maintenant close'}
        );
      this.poll.clos = true;
      this.poll.selectedChoice = this.poll.pollChoices.find(pc => pc.id === event.extendedProps.choiceid);
    }, (error) => {
      this.messageService.add(
        {
          severity: 'warn',
          summary: 'Sélection de cette date impossible',
          detail: 'Le sondage n\'a pu être clos'}
          );
    });

    return;

  }

  downloadICS(): void {
    if (!this.poll.selectedChoice) {
      return;
    }

    const choice = this.poll.selectedChoice;
    const startDate = new Date(choice.startDate);
    const endDate = new Date(choice.endDate);

    const formatDate = (date: Date): string => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DoodleStudent//FR',
      'BEGIN:VEVENT',
      `UID:${this.poll.slug}@doodlestudent.fr`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${this.poll.title}`,
      `DESCRIPTION:${this.poll.description || ''}`,
      `LOCATION:${this.poll.location || ''}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'event.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
