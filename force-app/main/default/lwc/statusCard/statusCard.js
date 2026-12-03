import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api head = 'Pipeline Status';
    @api status = 'Ready';
}
