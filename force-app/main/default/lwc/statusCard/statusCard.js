import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api headingTitle1 = 'Pipeline Status';
    @api statusTextVariable1 = 'Ready';
}